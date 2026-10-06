from fastapi import Depends, HTTPException, Request
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models import APPLICATION_STATUSES, User

templates = Jinja2Templates(directory="app/templates")
templates.env.globals["app_name"] = get_settings().app_name
templates.env.globals["STATUSES"] = APPLICATION_STATUSES
templates.env.filters["dt"] = lambda d: d.strftime("%d/%m/%Y %H:%M") if d else "—"


class LoginRequired(HTTPException):
    def __init__(self):
        super().__init__(status_code=303, headers={"Location": "/login"})


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    user_id = request.session.get("user_id")
    user = db.get(User, user_id) if user_id else None
    if user is None:
        raise LoginRequired()
    return user


def flash(request: Request, message: str, category: str = "info") -> None:
    # Reatribui a lista para que o middleware perceba a alteração da sessão.
    request.session["flash"] = [*request.session.get("flash", []), {"message": message, "category": category}]


def render(request: Request, template: str, user: User | None = None, status_code: int = 200, **ctx):
    messages = request.session.pop("flash", [])
    return templates.TemplateResponse(
        request,
        template,
        {"user": user, "messages": messages, "ai_enabled": get_settings().ai_enabled, **ctx},
        status_code=status_code,
    )


def get_owned(db: Session, model, obj_id: int, user: User):
    obj = db.get(model, obj_id)
    if obj is None or obj.user_id != user.id:
        raise HTTPException(status_code=404, detail="Não encontrado")
    return obj
