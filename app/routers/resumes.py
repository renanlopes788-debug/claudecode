import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, RedirectResponse, Response
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.deps import current_user, flash, get_owned, render
from app.models import JobPosting, Resume, User
from app.schemas import ResumeContent, ResumeEducation, ResumeExperience, ResumeProject
from app.services import ai, ats, parser, quota, renderer
from app.services.applications import safe_filename
from app.services.profile_builder import lines, profile_context, profile_to_resume

router = APIRouter(prefix="/resumes")


def _content(resume: Resume) -> ResumeContent:
    return ResumeContent.model_validate(resume.content or {})


def _refresh_score(resume: Resume) -> None:
    if resume.job and resume.content:
        resume.ats_score = ats.match_report(_content(resume).plain_text(), resume.job.keywords or [])["score"]


def _ai_allowed(request: Request, db: Session, user: User) -> bool:
    try:
        quota.check_ai(db, user)
        return True
    except quota.QuotaExceeded as exc:
        flash(request, str(exc), "error")
        return False


@router.get("")
def list_resumes(request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resumes = db.query(Resume).filter_by(user_id=user.id).order_by(Resume.updated_at.desc()).all()
    return render(request, "resumes/list.html", user, resumes=resumes)


@router.get("/new")
def new_resume(request: Request, user: User = Depends(current_user)):
    return render(request, "resumes/new.html", user, templates_available=renderer.TEMPLATES)


@router.post("/from-profile")
def from_profile(
    request: Request, template: str = Form("classic"), user: User = Depends(current_user), db: Session = Depends(get_db)
):
    resume = Resume(
        user_id=user.id,
        title="Currículo geral (perfil)",
        source="generated",
        template=template,
        content=profile_to_resume(user).model_dump(),
    )
    db.add(resume)
    db.commit()
    flash(request, "Currículo criado a partir do seu perfil.", "success")
    return RedirectResponse(f"/resumes/{resume.id}", status_code=303)


@router.post("/upload")
async def upload_resume(
    request: Request,
    file: UploadFile = File(...),
    title: str = Form(""),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Funcionalidade 4: importa um currículo já pronto (PDF, DOCX ou TXT)."""
    settings = get_settings()
    data = await file.read()
    if len(data) > settings.max_upload_mb * 1024 * 1024:
        flash(request, f"Arquivo maior que {settings.max_upload_mb} MB.", "error")
        return RedirectResponse("/resumes/new", status_code=303)
    filename = Path(file.filename or "curriculo").name
    try:
        text = parser.extract_text(filename, data)
    except parser.UnsupportedFile as exc:
        flash(request, str(exc), "error")
        return RedirectResponse("/resumes/new", status_code=303)
    except Exception:
        flash(request, "Não foi possível ler o arquivo. Ele pode estar corrompido ou protegido.", "error")
        return RedirectResponse("/resumes/new", status_code=303)

    user_dir = settings.storage_dir / str(user.id)
    user_dir.mkdir(parents=True, exist_ok=True)
    stored = user_dir / f"{uuid.uuid4().hex}{Path(filename).suffix.lower()}"
    stored.write_bytes(data)

    if text and _ai_allowed(request, db, user):
        content, used_ai = ai.parse_resume(text)
        if used_ai:
            quota.record_ai(db, user)
    else:
        content, used_ai = ai.heuristic_parse(text), False
    resume = Resume(
        user_id=user.id,
        title=title.strip() or Path(filename).stem,
        source="uploaded",
        template="classic",
        content=content.model_dump(),
        raw_text=text,
        original_filename=filename,
        original_path=str(stored),
    )
    db.add(resume)
    db.commit()
    if not text:
        flash(request, "Arquivo salvo, mas sem texto extraível (PDF escaneado?). Você ainda pode enviá-lo como está.", "warning")
    else:
        how = "interpretado com IA" if used_ai else "interpretado no modo offline — revise os dados em Editar"
        flash(request, f"Currículo importado e {how}.", "success")
    return RedirectResponse(f"/resumes/{resume.id}", status_code=303)


@router.get("/{resume_id}")
def resume_detail(resume_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    jobs = db.query(JobPosting).filter_by(user_id=user.id).order_by(JobPosting.created_at.desc()).all()
    content = _content(resume)
    report = ats.match_report(content.plain_text(), resume.job.keywords or []) if resume.job else None
    return render(
        request,
        "resumes/detail.html",
        user,
        resume=resume,
        content=content,
        jobs=jobs,
        report=report,
        templates_available=renderer.TEMPLATES,
    )


@router.get("/{resume_id}/edit")
def edit_resume_page(resume_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    content = _content(resume)
    # Linhas em branco para o usuário incluir novos itens.
    content.experiences += [ResumeExperience(), ResumeExperience()]
    content.education += [ResumeEducation()]
    content.projects += [ResumeProject()]
    return render(request, "resumes/edit.html", user, resume=resume, content=content)


def content_from_form(form) -> ResumeContent:
    def g(key: str) -> str:
        return str(form.get(key, "")).strip()

    def indexed(prefix: str) -> list[int]:
        idx = {int(k.split("-")[1]) for k in form.keys() if k.startswith(prefix + "-") and k.split("-")[1].isdigit()}
        return sorted(idx)

    content = ResumeContent(
        full_name=g("full_name"),
        headline=g("headline"),
        summary=g("summary"),
        skills=[s.strip() for s in g("skills").replace("\n", ",").split(",") if s.strip()],
        languages=lines(g("languages")),
        certifications=lines(g("certifications")),
    )
    for field in type(content.contact).model_fields:
        setattr(content.contact, field, g(f"contact_{field}"))
    for i in indexed("exp"):
        exp = ResumeExperience(
            company=g(f"exp-{i}-company"),
            role=g(f"exp-{i}-role"),
            period=g(f"exp-{i}-period"),
            location=g(f"exp-{i}-location"),
            bullets=lines(g(f"exp-{i}-bullets")),
        )
        if exp.company or exp.role or exp.bullets:
            content.experiences.append(exp)
    for i in indexed("edu"):
        edu = ResumeEducation(
            institution=g(f"edu-{i}-institution"),
            degree=g(f"edu-{i}-degree"),
            period=g(f"edu-{i}-period"),
            details=g(f"edu-{i}-details"),
        )
        if edu.institution or edu.degree:
            content.education.append(edu)
    for i in indexed("proj"):
        proj = ResumeProject(name=g(f"proj-{i}-name"), description=g(f"proj-{i}-description"), url=g(f"proj-{i}-url"))
        if proj.name:
            content.projects.append(proj)
    return content


@router.post("/{resume_id}/edit")
async def save_resume(resume_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    form = await request.form()
    resume.title = str(form.get("title", resume.title)).strip() or resume.title
    resume.content = content_from_form(form).model_dump()
    if resume.source == "uploaded":
        resume.source = "edited"
    _refresh_score(resume)
    db.commit()
    flash(request, "Currículo atualizado.", "success")
    return RedirectResponse(f"/resumes/{resume.id}", status_code=303)


@router.post("/{resume_id}/enrich")
def enrich_resume(
    resume_id: int,
    request: Request,
    instructions: str = Form(""),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Inclui no currículo as informações do perfil que estão faltando (+ instruções livres com IA)."""
    resume = get_owned(db, Resume, resume_id, user)
    content = ai.merge_with_profile(_content(resume), profile_to_resume(user))
    used_ai = False
    if get_settings().ai_enabled and _ai_allowed(request, db, user):
        content, used_ai = ai.enrich_resume(content, profile_context(user), instructions)
        if used_ai:
            quota.record_ai(db, user)
    resume.content = content.model_dump()
    resume.source = "edited"
    _refresh_score(resume)
    db.commit()
    flash(request, "Informações do perfil incluídas" + (" e instruções aplicadas com IA." if used_ai else "."), "success")
    return RedirectResponse(f"/resumes/{resume.id}", status_code=303)


@router.post("/{resume_id}/standardize")
def standardize(
    resume_id: int,
    request: Request,
    template: str = Form("classic"),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    resume = get_owned(db, Resume, resume_id, user)
    content, used_ai = _content(resume), False
    if _ai_allowed(request, db, user):
        content, used_ai = ai.standardize_resume(content)
        if used_ai:
            quota.record_ai(db, user)
    resume.content = content.model_dump()
    resume.template = template if template in renderer.TEMPLATES else "classic"
    resume.source = "standardized"
    _refresh_score(resume)
    db.commit()
    flash(request, "Currículo padronizado" + (" com IA." if used_ai else " (modo offline)."), "success")
    return RedirectResponse(f"/resumes/{resume.id}", status_code=303)


@router.post("/{resume_id}/tailor")
def tailor(
    resume_id: int,
    request: Request,
    job_id: int = Form(...),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Cria uma cópia do currículo personalizada para uma vaga."""
    resume = get_owned(db, Resume, resume_id, user)
    job = get_owned(db, JobPosting, job_id, user)
    if not _ai_allowed(request, db, user):
        return RedirectResponse(f"/resumes/{resume.id}", status_code=303)
    base = ai.merge_with_profile(_content(resume), profile_to_resume(user))
    context = f"Currículo atual:\n{base.model_dump_json(indent=2)}\n\nPerfil completo:\n{profile_context(user)}"
    content, used_ai = ai.tailor_resume(base, context, job.title, job.company, job.description)
    if used_ai:
        quota.record_ai(db, user)
    new = Resume(
        user_id=user.id,
        job_id=job.id,
        title=" – ".join(x for x in [job.title or "Vaga", job.company] if x),
        source="generated",
        template=resume.template,
        content=content.model_dump(),
        ats_score=ats.match_report(content.plain_text(), job.keywords or [])["score"],
    )
    db.add(new)
    db.commit()
    flash(request, f"Versão personalizada criada. Compatibilidade: {new.ats_score}%.", "success")
    return RedirectResponse(f"/resumes/{new.id}", status_code=303)


@router.post("/{resume_id}/template")
def change_template(
    resume_id: int,
    request: Request,
    template: str = Form(...),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    resume = get_owned(db, Resume, resume_id, user)
    if template in renderer.TEMPLATES:
        resume.template = template
        db.commit()
    return RedirectResponse(f"/resumes/{resume.id}", status_code=303)


@router.post("/{resume_id}/duplicate")
def duplicate(resume_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    copy = Resume(
        user_id=user.id,
        job_id=resume.job_id,
        title=f"{resume.title} (cópia)",
        source="edited",
        template=resume.template,
        content=resume.content,
        ats_score=resume.ats_score,
    )
    db.add(copy)
    db.commit()
    return RedirectResponse(f"/resumes/{copy.id}", status_code=303)


@router.post("/{resume_id}/delete")
def delete_resume(resume_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    if resume.original_path:
        Path(resume.original_path).unlink(missing_ok=True)
    db.delete(resume)
    db.commit()
    flash(request, "Currículo removido.")
    return RedirectResponse("/resumes", status_code=303)


@router.get("/{resume_id}/pdf")
def download_pdf(resume_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    content = _content(resume)
    name = f"Curriculo_{safe_filename(content.full_name)}.pdf"
    return Response(
        renderer.render_pdf(content, resume.template),
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{name}"'},
    )


@router.get("/{resume_id}/docx")
def download_docx(resume_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    content = _content(resume)
    name = f"Curriculo_{safe_filename(content.full_name)}.docx"
    return Response(
        renderer.render_docx(content, resume.template),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{name}"'},
    )


@router.get("/{resume_id}/original")
def download_original(resume_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    resume = get_owned(db, Resume, resume_id, user)
    if not resume.original_path or not Path(resume.original_path).exists():
        raise HTTPException(404, "Arquivo original não disponível")
    return FileResponse(resume.original_path, filename=resume.original_filename)
