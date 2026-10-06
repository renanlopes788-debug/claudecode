"""Ciclo de vida de uma candidatura: envio, rastreamento, respostas e lembretes."""

import logging
import re
from datetime import timedelta
from pathlib import Path

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import Application, ApplicationEvent, User, utcnow
from app.schemas import ResumeContent
from app.security import decrypt_secret
from app.services import mailer, notifier, quota, renderer

log = logging.getLogger(__name__)

EVENT_LABELS = {
    "created": "Candidatura criada",
    "scheduled": "Envio agendado",
    "sent": "E-mail enviado",
    "failed": "Falha no envio",
    "opened": "E-mail aberto pela empresa",
    "resume_viewed": "Currículo visualizado online",
    "replied": "Resposta recebida",
    "status": "Status atualizado",
    "follow_up": "Lembrete de follow-up",
    "note": "Anotação",
}


def record(db: Session, app: Application, kind: str, detail: str = "") -> None:
    db.add(ApplicationEvent(application_id=app.id, kind=kind, detail=detail))


def smtp_config(user: User) -> mailer.SMTPConfig:
    us = user.settings
    if us is None or not (us.smtp_host and us.smtp_user and us.smtp_password_enc):
        raise mailer.MailError("Configure o servidor SMTP em Configurações antes de enviar.")
    return mailer.SMTPConfig(
        host=us.smtp_host,
        port=us.smtp_port,
        user=us.smtp_user,
        password=decrypt_secret(us.smtp_password_enc),
        use_ssl=us.smtp_use_ssl,
        from_name=us.from_name or (user.profile.full_name if user.profile else user.name),
    )


def safe_filename(text: str) -> str:
    cleaned = re.sub(r"[^\w\s-]", "", text, flags=re.UNICODE).strip()
    return re.sub(r"\s+", "_", cleaned) or "curriculo"


def build_attachment(app: Application) -> mailer.Attachment | None:
    resume = app.resume
    if resume is None:
        return None
    if app.attach_original and resume.original_path and Path(resume.original_path).exists():
        ext = Path(resume.original_path).suffix.lower()
        mimetypes = {
            ".pdf": "application/pdf",
            ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ".txt": "text/plain",
        }
        return mailer.Attachment(
            filename=resume.original_filename or f"curriculo{ext}",
            data=Path(resume.original_path).read_bytes(),
            mimetype=mimetypes.get(ext, "application/octet-stream"),
        )
    content = ResumeContent.model_validate(resume.content or {})
    return mailer.Attachment(
        filename=f"Curriculo_{safe_filename(content.full_name)}.pdf",
        data=renderer.render_pdf(content, resume.template),
    )


def tracking_urls(app: Application) -> tuple[str, str]:
    base = get_settings().public_base_url.rstrip("/")
    return f"{base}/t/o/{app.tracking_token}.gif", f"{base}/t/r/{app.tracking_token}"


def send_application(db: Session, app: Application, transport=None) -> bool:
    """Envia a candidatura. `transport` pode ser substituído em testes."""
    transport = transport or mailer.send
    user = db.get(User, app.user_id)
    try:
        quota.check_send(db, user)
        cfg = smtp_config(user)
        us = user.settings
        pixel_url, resume_url = tracking_urls(app) if us.tracking_enabled else ("", "")
        attachment = build_attachment(app)
        msg = mailer.build_message(
            cfg,
            to=app.to_email,
            subject=app.subject,
            body=app.body,
            attachments=[attachment] if attachment else [],
            cc=cfg.sender if us.cc_myself else "",
            reply_to=us.reply_to,
            tracking_pixel_url=pixel_url,
            online_resume_url=resume_url if app.resume and not app.attach_original else "",
        )
        transport(cfg, msg)
    except (mailer.MailError, quota.QuotaExceeded) as exc:
        app.status = "failed"
        app.error = str(exc)
        record(db, app, "failed", str(exc))
        db.commit()
        return False

    now = utcnow()
    app.status = "sent"
    app.error = ""
    app.sent_at = now
    app.message_id = msg["Message-ID"]
    app.follow_up_at = now + timedelta(days=user.settings.follow_up_days or 7)
    record(db, app, "sent", f"Para {app.to_email}")
    db.commit()
    _notify(user, app, "Currículo enviado", f"Sua candidatura para {app.position_title or app.company} foi enviada.")
    return True


def mark_opened(db: Session, app: Application) -> None:
    first = app.opened_at is None
    app.open_count += 1
    if first:
        app.opened_at = utcnow()
        if app.status == "sent":
            app.status = "opened"
        record(db, app, "opened")
    db.commit()
    if first:
        _notify(db.get(User, app.user_id), app, "E-mail aberto", f"{app.company or app.to_email} abriu seu e-mail.")


def mark_resume_viewed(db: Session, app: Application) -> None:
    first = app.resume_viewed_at is None
    app.resume_view_count += 1
    if first:
        app.resume_viewed_at = utcnow()
        if app.status in ("sent", "opened"):
            app.status = "opened"
        record(db, app, "resume_viewed")
    db.commit()
    if first:
        _notify(
            db.get(User, app.user_id), app, "Currículo visualizado", f"{app.company or app.to_email} abriu seu currículo."
        )


def mark_replied(db: Session, app: Application, snippet: str = "") -> None:
    if app.replied_at is not None:
        return
    app.replied_at = utcnow()
    app.reply_snippet = snippet[:2000]
    if app.status in ("sent", "opened", "scheduled"):
        app.status = "replied"
    record(db, app, "replied", snippet[:300])
    db.commit()
    _notify(db.get(User, app.user_id), app, "Resposta recebida! 🎉", f"{app.company or app.to_email} respondeu: {snippet[:200]}")


def due_follow_ups(db: Session) -> list[Application]:
    return (
        db.query(Application)
        .filter(
            Application.status.in_(["sent", "opened"]),
            Application.follow_up_at <= utcnow(),
            Application.follow_up_notified.is_(False),
        )
        .all()
    )


def _notify(user: User, app: Application, title: str, message: str) -> None:
    link = f"{get_settings().public_base_url.rstrip('/')}/applications/{app.id}"
    try:
        notifier.notify(user, title, message, link)
    except Exception:  # notificação nunca deve derrubar o fluxo principal
        log.exception("Falha ao notificar usuário %s", user.id)
