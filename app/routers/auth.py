from fastapi import APIRouter, Depends, Form, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import flash, render
from app.models import Profile, User, UserSettings, utcnow
from app.security import hash_password, verify_password

router = APIRouter()


@router.get("/login")
def login_page(request: Request):
    return render(request, "auth/login.html")


@router.post("/login")
def login(request: Request, email: str = Form(...), password: str = Form(...), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == email.strip().lower()))
    if user is None or not verify_password(password, user.password_hash):
        flash(request, "E-mail ou senha inválidos.", "error")
        return render(request, "auth/login.html", status_code=400)
    request.session.clear()
    request.session["user_id"] = user.id
    return RedirectResponse("/", status_code=303)


@router.get("/register")
def register_page(request: Request):
    return render(request, "auth/register.html")


@router.post("/register")
def register(
    request: Request,
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    consent: bool = Form(False),
    db: Session = Depends(get_db),
):
    email = email.strip().lower()
    errors = []
    if len(password) < 8:
        errors.append("A senha deve ter pelo menos 8 caracteres.")
    if "@" not in email:
        errors.append("Informe um e-mail válido.")
    if not consent:
        errors.append("É necessário aceitar os termos de uso e a política de privacidade (LGPD).")
    if db.scalar(select(User).where(User.email == email)):
        errors.append("Já existe uma conta com este e-mail.")
    if errors:
        for e in errors:
            flash(request, e, "error")
        return render(request, "auth/register.html", status_code=400, form={"name": name, "email": email})
    user = User(email=email, name=name.strip(), password_hash=hash_password(password), consent_at=utcnow())
    user.profile = Profile(full_name=name.strip(), email=email)
    user.settings = UserSettings(smtp_user=email, imap_user=email, from_name=name.strip())
    db.add(user)
    db.commit()
    request.session.clear()
    request.session["user_id"] = user.id
    flash(request, "Conta criada! Comece preenchendo seu perfil profissional.", "success")
    return RedirectResponse("/profile", status_code=303)


@router.post("/logout")
def logout(request: Request):
    request.session.clear()
    return RedirectResponse("/login", status_code=303)
