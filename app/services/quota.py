"""Limites de uso por plano (base para a futura cobrança)."""

from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import PLANS
from app.models import Application, UsageRecord, User, utcnow


class QuotaExceeded(RuntimeError):
    pass


def _month_start() -> datetime:
    now = utcnow()
    return now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)


def sends_this_month(db: Session, user: User) -> int:
    return db.scalar(
        select(func.count(Application.id)).where(
            Application.user_id == user.id, Application.sent_at >= _month_start()
        )
    ) or 0


def ai_this_month(db: Session, user: User) -> int:
    return db.scalar(
        select(func.count(UsageRecord.id)).where(
            UsageRecord.user_id == user.id, UsageRecord.kind == "ai", UsageRecord.created_at >= _month_start()
        )
    ) or 0


def usage_summary(db: Session, user: User) -> dict:
    plan = PLANS.get(user.plan, PLANS["free"])
    return {
        "plan": plan,
        "plan_key": user.plan,
        "sends": sends_this_month(db, user),
        "sends_limit": plan["sends_per_month"],
        "ai": ai_this_month(db, user),
        "ai_limit": plan["ai_generations_per_month"],
    }


def check_send(db: Session, user: User) -> None:
    limit = PLANS.get(user.plan, PLANS["free"])["sends_per_month"]
    if limit is not None and sends_this_month(db, user) >= limit:
        raise QuotaExceeded(f"Limite de {limit} envios/mês do seu plano atingido. Faça upgrade em Planos.")


def check_ai(db: Session, user: User) -> None:
    limit = PLANS.get(user.plan, PLANS["free"])["ai_generations_per_month"]
    if limit is not None and ai_this_month(db, user) >= limit:
        raise QuotaExceeded(f"Limite de {limit} gerações com IA/mês atingido. Faça upgrade em Planos.")


def record_ai(db: Session, user: User) -> None:
    db.add(UsageRecord(user_id=user.id, kind="ai"))
