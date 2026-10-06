import base64
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, Form, HTTPException, Request
from fastapi.responses import FileResponse, RedirectResponse, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import current_user, flash, get_owned, render
from app.models import APPLICATION_STATUSES, Application, JobPosting, Resume, User
from app.schemas import ResumeContent
from app.services import ai, applications, quota, renderer
from app.services.applications import EVENT_LABELS, safe_filename

router = APIRouter()

PIXEL = base64.b64decode("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7")


@router.get("/applications")
def list_applications(
    request: Request, status: str = "", user: User = Depends(current_user), db: Session = Depends(get_db)
):
    query = db.query(Application).filter_by(user_id=user.id)
    if status:
        query = query.filter(Application.status == status)
    apps = query.order_by(Application.created_at.desc()).all()
    return render(request, "applications/list.html", user, apps=apps, status=status)


def _compose_defaults(user: User, resume: Resume | None, job: JobPosting | None, use_ai: bool, db: Session):
    content = ResumeContent.model_validate(resume.content or {}) if resume else ResumeContent(full_name=user.name)
    title = job.title if job else (content.headline or "")
    company = job.company if job else ""
    signature = user.settings.signature if user.settings else ""
    if use_ai:
        email, used_ai = ai.write_application_email(
            content, title, company, job.contact_name if job else "", job.description if job else "", signature
        )
        if used_ai:
            quota.record_ai(db, user)
            db.commit()
    else:
        email = ai.default_email(content, title, company, job.contact_name if job else "", signature)
    return {
        "to_email": job.contact_email if job else "",
        "subject": email.subject,
        "body": email.body,
        "company": company,
        "position_title": title,
    }


@router.get("/applications/new")
def compose(
    request: Request,
    resume_id: int | None = None,
    job_id: int | None = None,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Funcionalidade 3: tela de envio com assunto e apresentação formal preenchidos."""
    resume = get_owned(db, Resume, resume_id, user) if resume_id else None
    job = get_owned(db, JobPosting, job_id, user) if job_id else (resume.job if resume else None)
    resumes = db.query(Resume).filter_by(user_id=user.id).order_by(Resume.updated_at.desc()).all()
    jobs = db.query(JobPosting).filter_by(user_id=user.id).order_by(JobPosting.created_at.desc()).all()
    form = _compose_defaults(user, resume, job, use_ai=False, db=db)
    return render(
        request, "applications/new.html", user, resume=resume, job=job, resumes=resumes, jobs=jobs, form=form
    )


@router.post("/applications/compose-ai")
def compose_ai(
    request: Request,
    resume_id: int | None = Form(None),
    job_id: int | None = Form(None),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    resume = get_owned(db, Resume, resume_id, user) if resume_id else None
    job = get_owned(db, JobPosting, job_id, user) if job_id else (resume.job if resume else None)
    use_ai = True
    try:
        quota.check_ai(db, user)
    except quota.QuotaExceeded as exc:
        flash(request, str(exc), "error")
        use_ai = False
    form = _compose_defaults(user, resume, job, use_ai=use_ai, db=db)
    resumes = db.query(Resume).filter_by(user_id=user.id).order_by(Resume.updated_at.desc()).all()
    jobs = db.query(JobPosting).filter_by(user_id=user.id).order_by(JobPosting.created_at.desc()).all()
    return render(
        request, "applications/new.html", user, resume=resume, job=job, resumes=resumes, jobs=jobs, form=form
    )


@router.post("/applications")
def create_application(
    request: Request,
    to_email: str = Form(...),
    subject: str = Form(...),
    body: str = Form(...),
    resume_id: int | None = Form(None),
    job_id: int | None = Form(None),
    company: str = Form(""),
    position_title: str = Form(""),
    attach_original: bool = Form(False),
    action: str = Form("send"),
    scheduled_for: str = Form(""),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    resume = get_owned(db, Resume, resume_id, user) if resume_id else None
    job = get_owned(db, JobPosting, job_id, user) if job_id else None
    if "@" not in to_email:
        flash(request, "Informe um e-mail de destino válido.", "error")
        return RedirectResponse("/applications/new" + (f"?resume_id={resume_id}" if resume_id else ""), status_code=303)
    app = Application(
        user_id=user.id,
        resume_id=resume.id if resume else None,
        job_id=job.id if job else None,
        company=company.strip() or (job.company if job else ""),
        position_title=position_title.strip() or (job.title if job else ""),
        to_email=to_email.strip(),
        subject=subject.strip(),
        body=body.strip(),
        attach_original=attach_original and bool(resume and resume.original_path),
    )
    db.add(app)
    db.flush()
    applications.record(db, app, "created")

    if action == "schedule":
        try:
            app.scheduled_for = datetime.fromisoformat(scheduled_for)
        except ValueError:
            flash(request, "Data/hora de agendamento inválida.", "error")
            app.status = "draft"
            db.commit()
            return RedirectResponse(f"/applications/{app.id}", status_code=303)
        app.status = "scheduled"
        applications.record(db, app, "scheduled", app.scheduled_for.strftime("%d/%m/%Y %H:%M"))
        db.commit()
        flash(request, "Envio agendado.", "success")
    elif action == "draft":
        db.commit()
        flash(request, "Rascunho salvo.", "success")
    else:
        db.commit()
        if applications.send_application(db, app):
            flash(request, f"Currículo enviado para {app.to_email}!", "success")
        else:
            flash(request, f"Não foi possível enviar: {app.error}", "error")
    return RedirectResponse(f"/applications/{app.id}", status_code=303)


@router.get("/applications/{app_id}")
def application_detail(app_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    app = get_owned(db, Application, app_id, user)
    return render(request, "applications/detail.html", user, app=app, event_labels=EVENT_LABELS)


@router.post("/applications/{app_id}/send")
def send_now(app_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    app = get_owned(db, Application, app_id, user)
    if app.status not in ("draft", "failed", "scheduled"):
        flash(request, "Esta candidatura já foi enviada.", "warning")
    elif applications.send_application(db, app):
        flash(request, "Enviado!", "success")
    else:
        flash(request, f"Falha no envio: {app.error}", "error")
    return RedirectResponse(f"/applications/{app.id}", status_code=303)


@router.post("/applications/{app_id}/status")
def update_status(
    app_id: int,
    request: Request,
    status: str = Form(...),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    app = get_owned(db, Application, app_id, user)
    if status not in APPLICATION_STATUSES:
        raise HTTPException(400, "Status inválido")
    app.status = status
    applications.record(db, app, "status", APPLICATION_STATUSES[status])
    db.commit()
    return RedirectResponse(f"/applications/{app.id}", status_code=303)


@router.post("/applications/{app_id}/notes")
def add_note(
    app_id: int, request: Request, note: str = Form(...), user: User = Depends(current_user), db: Session = Depends(get_db)
):
    app = get_owned(db, Application, app_id, user)
    applications.record(db, app, "note", note.strip())
    db.commit()
    return RedirectResponse(f"/applications/{app.id}", status_code=303)


@router.post("/applications/{app_id}/delete")
def delete_application(app_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(get_owned(db, Application, app_id, user))
    db.commit()
    flash(request, "Candidatura removida.")
    return RedirectResponse("/applications", status_code=303)


# ---------------------------------------------------------------- rastreamento (público)


def _is_owner(request: Request, app: Application) -> bool:
    return request.session.get("user_id") == app.user_id


@router.get("/t/o/{token}.gif")
def track_open(token: str, request: Request, db: Session = Depends(get_db)):
    app = db.query(Application).filter_by(tracking_token=token).first()
    if app and app.sent_at and not _is_owner(request, app):
        applications.mark_opened(db, app)
    return Response(PIXEL, media_type="image/gif", headers={"Cache-Control": "no-store, max-age=0"})


@router.get("/t/r/{token}")
def track_resume(token: str, request: Request, db: Session = Depends(get_db)):
    app = db.query(Application).filter_by(tracking_token=token).first()
    if app is None or app.resume is None:
        raise HTTPException(404, "Currículo não encontrado")
    if app.sent_at and not _is_owner(request, app):
        applications.mark_resume_viewed(db, app)
    resume = app.resume
    if app.attach_original and resume.original_path and Path(resume.original_path).exists():
        return FileResponse(resume.original_path, filename=resume.original_filename, content_disposition_type="inline")
    content = ResumeContent.model_validate(resume.content or {})
    return Response(
        renderer.render_pdf(content, resume.template),
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="Curriculo_{safe_filename(content.full_name)}.pdf"'},
    )
