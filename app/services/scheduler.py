"""Tarefas periódicas: envios agendados, leitura de respostas e lembretes de follow-up."""

import logging

from apscheduler.schedulers.background import BackgroundScheduler

from app.config import get_settings
from app.database import SessionLocal
from app.models import Application, User, utcnow
from app.services import applications, inbox

log = logging.getLogger(__name__)
_scheduler: BackgroundScheduler | None = None


def run_cycle() -> dict:
    stats = {"sent": 0, "replies": 0, "follow_ups": 0}
    with SessionLocal() as db:
        due = (
            db.query(Application)
            .filter(Application.status == "scheduled", Application.scheduled_for <= utcnow())
            .all()
        )
        for app in due:
            if applications.send_application(db, app):
                stats["sent"] += 1

        for user in db.query(User).all():
            stats["replies"] += inbox.check_user_inbox(db, user)

        for app in applications.due_follow_ups(db):
            app.follow_up_notified = True
            applications.record(db, app, "follow_up", "Sem resposta até agora. Que tal enviar um follow-up?")
            db.commit()
            applications._notify(
                db.get(User, app.user_id),
                app,
                "Hora do follow-up",
                f"Ainda sem resposta de {app.company or app.to_email}. Considere enviar um e-mail de acompanhamento.",
            )
            stats["follow_ups"] += 1
    return stats


def _safe_cycle() -> None:
    try:
        stats = run_cycle()
        if any(stats.values()):
            log.info("Ciclo do agendador: %s", stats)
    except Exception:
        log.exception("Erro no ciclo do agendador")


def start() -> None:
    global _scheduler
    settings = get_settings()
    if not settings.enable_scheduler or _scheduler is not None:
        return
    _scheduler = BackgroundScheduler(daemon=True)
    _scheduler.add_job(_safe_cycle, "interval", minutes=settings.scheduler_interval_minutes, id="cycle")
    _scheduler.start()


def shutdown() -> None:
    global _scheduler
    if _scheduler is not None:
        _scheduler.shutdown(wait=False)
        _scheduler = None
