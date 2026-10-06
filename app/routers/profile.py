from fastapi import APIRouter, Depends, Form, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import current_user, flash, get_owned, render
from app.models import Education, Experience, Profile, User

router = APIRouter(prefix="/profile")

PROFILE_FIELDS = [
    "full_name", "headline", "email", "phone", "location", "linkedin", "github", "portfolio", "summary",
    "desired_role", "salary_expectation", "availability", "skills", "languages", "certifications", "projects",
    "extra_info",
]


@router.get("")
def profile_page(request: Request, user: User = Depends(current_user)):
    return render(request, "profile/edit.html", user, profile=user.profile)


@router.post("")
async def save_profile(request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    form = await request.form()
    profile = user.profile or Profile(user_id=user.id)
    for field in PROFILE_FIELDS:
        setattr(profile, field, str(form.get(field, "")).strip())
    user.profile = profile
    db.commit()
    flash(request, "Perfil salvo.", "success")
    return RedirectResponse("/profile", status_code=303)


@router.post("/experiences")
def add_experience(
    request: Request,
    company: str = Form(...),
    role: str = Form(...),
    location: str = Form(""),
    start: str = Form(""),
    end: str = Form(""),
    current: bool = Form(False),
    description: str = Form(""),
    achievements: str = Form(""),
    exp_id: int | None = Form(None),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    exp = get_owned(db, Experience, exp_id, user) if exp_id else Experience(user_id=user.id, position=len(user.experiences))
    exp.company, exp.role, exp.location = company.strip(), role.strip(), location.strip()
    exp.start, exp.end, exp.current = start.strip(), end.strip(), current
    exp.description, exp.achievements = description.strip(), achievements.strip()
    db.add(exp)
    db.commit()
    flash(request, "Experiência salva.", "success")
    return RedirectResponse("/profile#experiencias", status_code=303)


@router.post("/experiences/{exp_id}/delete")
def delete_experience(exp_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(get_owned(db, Experience, exp_id, user))
    db.commit()
    flash(request, "Experiência removida.")
    return RedirectResponse("/profile#experiencias", status_code=303)


@router.post("/educations")
def add_education(
    request: Request,
    institution: str = Form(...),
    degree: str = Form(...),
    field: str = Form(""),
    start: str = Form(""),
    end: str = Form(""),
    details: str = Form(""),
    edu_id: int | None = Form(None),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    edu = get_owned(db, Education, edu_id, user) if edu_id else Education(user_id=user.id, position=len(user.educations))
    edu.institution, edu.degree, edu.field = institution.strip(), degree.strip(), field.strip()
    edu.start, edu.end, edu.details = start.strip(), end.strip(), details.strip()
    db.add(edu)
    db.commit()
    flash(request, "Formação salva.", "success")
    return RedirectResponse("/profile#formacao", status_code=303)


@router.post("/educations/{edu_id}/delete")
def delete_education(edu_id: int, request: Request, user: User = Depends(current_user), db: Session = Depends(get_db)):
    db.delete(get_owned(db, Education, edu_id, user))
    db.commit()
    flash(request, "Formação removida.")
    return RedirectResponse("/profile#formacao", status_code=303)
