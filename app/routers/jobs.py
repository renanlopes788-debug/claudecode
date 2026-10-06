from fastapi import APIRouter, Depends, Form, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import current_user, flash, get_owned, render
from app.models import JobPosting, Resume, User
from app.services import ai, ats, quota
from app.services.profile_builder import profile_context, profile_to_resume

router = APIRouter(prefix="/jobs")


@router.get("")
def list_jobs(request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    jobs = db.query(JobPosting).filter_by(user_id=user.id).order_by(JobPosting.created_at.desc()).all()
    return render(request, "jobs/list.html", user, jobs=jobs)


@router.get("/new")
def new_job(request: Request, user: User = Depends(current_user)):
    return render(request, "jobs/new.html", user)


@router.post("")
def create_job(
    request: Request,
    description: str = Form(...),
    company: str = Form(""),
    title: str = Form(""),
    contact_email: str = Form(""),
    url: str = Form(""),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    analysis, _ = ai.analyze_job(description)
    job = JobPosting(
        user_id=user.id,
        description=description.strip(),
        company=company.strip() or analysis.company,
        title=title.strip() or analysis.title,
        contact_email=contact_email.strip() or analysis.contact_email,
        contact_name=analysis.contact_name,
        location=analysis.location,
        url=url.strip(),
        keywords=analysis.keywords or ats.extract_keywords(description),
    )
    db.add(job)
    db.commit()
    flash(request, "Vaga cadastrada e analisada.", "success")
    return RedirectResponse(f"/jobs/{job.id}", status_code=303)


@router.get("/{job_id}")
def job_detail(job_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    job = get_owned(db, JobPosting, job_id, user)
    profile_match = ats.match_report(profile_to_resume(user).plain_text(), job.keywords or [])
    resumes = db.query(Resume).filter_by(user_id=user.id).order_by(Resume.updated_at.desc()).all()
    return render(request, "jobs/detail.html", user, job=job, match=profile_match, resumes=resumes)


@router.post("/{job_id}/update")
def update_job(
    job_id: int,
    request: Request,
    company: str = Form(""),
    title: str = Form(""),
    contact_email: str = Form(""),
    contact_name: str = Form(""),
    keywords: str = Form(""),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    job = get_owned(db, JobPosting, job_id, user)
    job.company, job.title = company.strip(), title.strip()
    job.contact_email, job.contact_name = contact_email.strip(), contact_name.strip()
    job.keywords = [k.strip() for k in keywords.split(",") if k.strip()]
    db.commit()
    flash(request, "Vaga atualizada.", "success")
    return RedirectResponse(f"/jobs/{job.id}", status_code=303)


@router.post("/{job_id}/delete")
def delete_job(job_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(get_owned(db, JobPosting, job_id, user))
    db.commit()
    flash(request, "Vaga removida.")
    return RedirectResponse("/jobs", status_code=303)


@router.post("/{job_id}/generate")
def generate_resume(
    job_id: int,
    request: Request,
    template: str = Form("modern"),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Funcionalidade 1: cria um currículo personalizado para a vaga a partir do perfil salvo."""
    job = get_owned(db, JobPosting, job_id, user)
    try:
        quota.check_ai(db, user)
    except quota.QuotaExceeded as exc:
        flash(request, str(exc), "error")
        return RedirectResponse(f"/jobs/{job.id}", status_code=303)
    base = profile_to_resume(user)
    content, used_ai = ai.tailor_resume(base, profile_context(user), job.title, job.company, job.description)
    if used_ai:
        quota.record_ai(db, user)
    report = ats.match_report(content.plain_text(), job.keywords or [])
    resume = Resume(
        user_id=user.id,
        job_id=job.id,
        title=" – ".join(x for x in [job.title or "Vaga", job.company] if x),
        source="generated",
        template=template,
        content=content.model_dump(),
        ats_score=report["score"],
    )
    db.add(resume)
    db.commit()
    mode = "com IA" if used_ai else "no modo offline (configure a ANTHROPIC_API_KEY para usar IA)"
    flash(request, f"Currículo personalizado gerado {mode}. Compatibilidade: {report['score']}%.", "success")
    return RedirectResponse(f"/resumes/{resume.id}", status_code=303)
