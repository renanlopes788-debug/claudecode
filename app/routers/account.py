"""Painel, configurações de integrações, planos e direitos do titular (LGPD)."""

import json
from pathlib import Path

from fastapi import APIRouter, Depends, Form, Request
from fastapi.responses import RedirectResponse, Response
from sqlalchemy.orm import Session

from app.config import PLANS
from app.database import get_db
from app.deps import current_user, flash, render
from app.models import Application, Resume, User, utcnow
from app.security import encrypt_secret, verify_password
from app.services import applications, mailer, notifier, quota
from app.services.profile_builder import profile_to_resume

router = APIRouter()

PROFILE_CHECKLIST = [
    ("full_name", "Nome completo"),
    ("headline", "Título profissional"),
    ("phone", "Telefone"),
    ("location", "Localização"),
    ("linkedin", "LinkedIn"),
    ("summary", "Resumo profissional"),
    ("skills", "Competências"),
    ("languages", "Idiomas"),
]


@router.get("/")
def dashboard(request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    apps = db.query(Application).filter_by(user_id=user.id).all()
    sent = [a for a in apps if a.sent_at]
    counts = {key: sum(1 for a in apps if a.status == key) for key in ("scheduled", "sent", "opened", "replied", "interview", "offer", "rejected", "failed", "draft")}
    stats = {
        "total_sent": len(sent),
        "open_rate": round(100 * sum(1 for a in sent if a.opened_at or a.resume_viewed_at) / len(sent)) if sent else 0,
        "reply_rate": round(100 * sum(1 for a in sent if a.replied_at) / len(sent)) if sent else 0,
        "interviews": counts["interview"] + counts["offer"],
    }
    p = user.profile
    missing = [label for field, label in PROFILE_CHECKLIST if not (p and getattr(p, field))]
    if not user.experiences:
        missing.append("Experiências")
    if not user.educations:
        missing.append("Formação")
    completeness = round(100 * (len(PROFILE_CHECKLIST) + 2 - len(missing)) / (len(PROFILE_CHECKLIST) + 2))
    us = user.settings
    recent = sorted(apps, key=lambda a: a.created_at, reverse=True)[:8]
    follow_ups = [a for a in apps if a.follow_up_notified and a.status in ("sent", "opened")]
    return render(
        request,
        "dashboard.html",
        user,
        stats=stats,
        counts=counts,
        recent=recent,
        follow_ups=follow_ups,
        completeness=completeness,
        missing=missing,
        smtp_ok=bool(us and us.smtp_host and us.smtp_password_enc),
        resume_count=db.query(Resume).filter_by(user_id=user.id).count(),
        usage=quota.usage_summary(db, user),
    )


@router.get("/settings")
def settings_page(request: Request, user: User = Depends(current_user)):
    return render(request, "settings/edit.html", user, s=user.settings)


@router.post("/settings")
async def save_settings(request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    form = await request.form()
    s = user.settings
    for field in ("smtp_host", "smtp_user", "from_name", "reply_to", "imap_host", "imap_user", "signature",
                  "telegram_chat_id", "webhook_url"):
        setattr(s, field, str(form.get(field, "")).strip())
    for field, default in (("smtp_port", 587), ("imap_port", 993), ("follow_up_days", 7)):
        try:
            setattr(s, field, int(form.get(field) or default))
        except ValueError:
            setattr(s, field, default)
    for field in ("smtp_use_ssl", "cc_myself", "tracking_enabled", "notify_email"):
        setattr(s, field, form.get(field) == "on")
    # Senhas só são substituídas quando o usuário digita uma nova.
    if form.get("smtp_password"):
        s.smtp_password_enc = encrypt_secret(str(form["smtp_password"]))
    if form.get("imap_password"):
        s.imap_password_enc = encrypt_secret(str(form["imap_password"]))
    if form.get("imap_same_as_smtp") == "on":
        s.imap_password_enc = s.smtp_password_enc
    db.commit()
    flash(request, "Configurações salvas.", "success")
    return RedirectResponse("/settings", status_code=303)


@router.post("/settings/test-email")
def test_email(request: Request, user: User = Depends(current_user)):
    try:
        cfg = applications.smtp_config(user)
        msg = mailer.build_message(cfg, cfg.sender, "Teste de envio", "Seu SMTP está configurado corretamente. ✅")
        mailer.send(cfg, msg)
        flash(request, f"E-mail de teste enviado para {cfg.sender}.", "success")
    except mailer.MailError as exc:
        flash(request, str(exc), "error")
    return RedirectResponse("/settings", status_code=303)


@router.post("/settings/test-notification")
def test_notification(request: Request, user: User = Depends(current_user)):
    channels = notifier.notify(user, "Teste de notificação", "Suas notificações estão funcionando.")
    if channels:
        flash(request, "Notificação enviada via: " + ", ".join(channels), "success")
    else:
        flash(request, "Nenhum canal de notificação respondeu. Verifique as configurações.", "warning")
    return RedirectResponse("/settings", status_code=303)


@router.get("/plans")
def plans_page(request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return render(request, "billing/plans.html", user, plans=PLANS, usage=quota.usage_summary(db, user))


@router.post("/plans/{plan_key}")
def choose_plan(plan_key: str, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if plan_key not in PLANS:
        flash(request, "Plano inválido.", "error")
        return RedirectResponse("/plans", status_code=303)
    # Modo demonstração: sem gateway de pagamento configurado o plano é alterado diretamente.
    # Ver docs/ROADMAP.md (integração com Stripe / Mercado Pago).
    user.plan = plan_key
    db.commit()
    flash(request, f"Plano alterado para {PLANS[plan_key]['name']} (modo demonstração, sem cobrança).", "success")
    return RedirectResponse("/plans", status_code=303)


@router.get("/account/export")
def export_data(user: User = Depends(current_user), db: Session = Depends(get_db)):
    """LGPD art. 18: portabilidade — exporta todos os dados do usuário em JSON."""
    data = {
        "exported_at": utcnow().isoformat(),
        "account": {"name": user.name, "email": user.email, "plan": user.plan, "created_at": user.created_at.isoformat()},
        "profile": profile_to_resume(user).model_dump(),
        "jobs": [
            {"company": j.company, "title": j.title, "contact_email": j.contact_email, "description": j.description}
            for j in user.jobs
        ],
        "resumes": [{"title": r.title, "source": r.source, "content": r.content} for r in user.resumes],
        "applications": [
            {
                "company": a.company,
                "position": a.position_title,
                "to": a.to_email,
                "subject": a.subject,
                "status": a.status,
                "sent_at": a.sent_at.isoformat() if a.sent_at else None,
                "events": [{"kind": e.kind, "detail": e.detail, "at": e.created_at.isoformat()} for e in a.events],
            }
            for a in user.applications
        ],
    }
    return Response(
        json.dumps(data, ensure_ascii=False, indent=2),
        media_type="application/json",
        headers={"Content-Disposition": 'attachment; filename="meus_dados.json"'},
    )


@router.post("/account/delete")
def delete_account(
    request: Request, password: str = Form(...), user: User = Depends(current_user), db: Session = Depends(get_db)
):
    """LGPD art. 18: eliminação dos dados pessoais."""
    if not verify_password(password, user.password_hash):
        flash(request, "Senha incorreta.", "error")
        return RedirectResponse("/settings", status_code=303)
    for resume in user.resumes:
        if resume.original_path:
            Path(resume.original_path).unlink(missing_ok=True)
    db.delete(user)
    db.commit()
    request.session.clear()
    return RedirectResponse("/login", status_code=303)
