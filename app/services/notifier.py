"""Notificações ao usuário: e-mail, Telegram e webhooks (Slack, Discord, Zapier, Make, n8n...)."""

import logging

import httpx

from app.config import get_settings
from app.models import User
from app.security import decrypt_secret
from app.services import mailer

log = logging.getLogger(__name__)


def notify(user: User, title: str, message: str, link: str = "") -> list[str]:
    """Envia a notificação por todos os canais configurados. Retorna os canais que funcionaram."""
    settings = get_settings()
    us = user.settings
    delivered: list[str] = []
    full = f"{title}\n{message}" + (f"\n{link}" if link else "")
    if us is None:
        return delivered

    if us.telegram_chat_id and settings.telegram_bot_token:
        try:
            httpx.post(
                f"https://api.telegram.org/bot{settings.telegram_bot_token}/sendMessage",
                json={"chat_id": us.telegram_chat_id, "text": full},
                timeout=10,
            ).raise_for_status()
            delivered.append("telegram")
        except httpx.HTTPError as exc:
            log.warning("Telegram falhou: %s", exc)

    if us.webhook_url:
        try:
            # "text" é lido pelo Slack; "content" pelo Discord; os demais campos servem a Zapier/Make/n8n.
            httpx.post(
                us.webhook_url,
                json={"text": full, "content": full, "title": title, "message": message, "link": link},
                timeout=10,
            ).raise_for_status()
            delivered.append("webhook")
        except httpx.HTTPError as exc:
            log.warning("Webhook falhou: %s", exc)

    if us.notify_email:
        cfg = _notification_smtp(user)
        if cfg:
            try:
                msg = mailer.build_message(cfg, user.email, f"[{settings.app_name}] {title}", full)
                mailer.send(cfg, msg)
                delivered.append("email")
            except mailer.MailError as exc:
                log.warning("Notificação por e-mail falhou: %s", exc)
    return delivered


def _notification_smtp(user: User) -> mailer.SMTPConfig | None:
    s = get_settings()
    if s.platform_smtp_host:
        return mailer.SMTPConfig(
            host=s.platform_smtp_host,
            port=s.platform_smtp_port,
            user=s.platform_smtp_user,
            password=s.platform_smtp_password,
            from_name=s.app_name,
            from_email=s.platform_smtp_from or s.platform_smtp_user,
        )
    us = user.settings
    if us and us.smtp_host:
        # Sem SMTP da plataforma, o usuário recebe a notificação na própria caixa.
        return mailer.SMTPConfig(
            host=us.smtp_host,
            port=us.smtp_port,
            user=us.smtp_user,
            password=decrypt_secret(us.smtp_password_enc),
            use_ssl=us.smtp_use_ssl,
            from_name=s.app_name,
        )
    return None
