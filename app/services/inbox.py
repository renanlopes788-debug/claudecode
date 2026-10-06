"""Detecção de respostas das empresas lendo a caixa de entrada do usuário via IMAP."""

import email
import imaplib
import logging
from email.header import decode_header, make_header
from email.utils import parseaddr

from sqlalchemy.orm import Session

from app.models import Application, User
from app.security import decrypt_secret
from app.services.applications import mark_replied

log = logging.getLogger(__name__)


def _decode(value: str) -> str:
    try:
        return str(make_header(decode_header(value or "")))
    except Exception:
        return value or ""


def _body_snippet(msg: email.message.Message) -> str:
    part = None
    if msg.is_multipart():
        for p in msg.walk():
            if p.get_content_type() == "text/plain" and "attachment" not in str(p.get("Content-Disposition")):
                part = p
                break
    else:
        part = msg
    if part is None:
        return ""
    payload = part.get_payload(decode=True) or b""
    text = payload.decode(part.get_content_charset() or "utf-8", errors="replace")
    # Remove o histórico citado.
    lines = [ln for ln in text.splitlines() if not ln.startswith(">")]
    return " ".join(" ".join(lines).split())[:500]


def match_reply(apps: list[Application], from_addr: str, in_reply_to: str, references: str) -> Application | None:
    for app in apps:
        if app.message_id and (app.message_id in in_reply_to or app.message_id in references):
            return app
    sender_domain = from_addr.split("@")[-1].lower()
    for app in apps:
        to = app.to_email.lower()
        if from_addr.lower() == to:
            return app
    generic = {"gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "yahoo.com.br", "icloud.com", "live.com"}
    if sender_domain not in generic:
        for app in apps:
            if app.to_email.lower().endswith("@" + sender_domain):
                return app
    return None


def check_user_inbox(db: Session, user: User) -> int:
    us = user.settings
    if not (us and us.imap_host and us.imap_user and us.imap_password_enc):
        return 0
    pending = (
        db.query(Application)
        .filter(Application.user_id == user.id, Application.sent_at.isnot(None), Application.replied_at.is_(None))
        .all()
    )
    if not pending:
        return 0
    since = min(a.sent_at for a in pending).strftime("%d-%b-%Y")
    found = 0
    try:
        with imaplib.IMAP4_SSL(us.imap_host, us.imap_port, timeout=30) as imap:
            imap.login(us.imap_user, decrypt_secret(us.imap_password_enc))
            imap.select("INBOX", readonly=True)
            _, data = imap.search(None, f'(SINCE "{since}")')
            for num in data[0].split():
                _, msg_data = imap.fetch(num, "(BODY.PEEK[])")
                msg = email.message_from_bytes(msg_data[0][1])
                from_addr = parseaddr(msg.get("From", ""))[1]
                if from_addr.lower() == (us.smtp_user or us.imap_user).lower():
                    continue
                app = match_reply(pending, from_addr, msg.get("In-Reply-To", ""), msg.get("References", ""))
                if app:
                    subject = _decode(msg.get("Subject", ""))
                    mark_replied(db, app, f"{subject} — {_body_snippet(msg)}")
                    pending.remove(app)
                    found += 1
                    if not pending:
                        break
    except (imaplib.IMAP4.error, OSError) as exc:
        log.warning("IMAP falhou para usuário %s: %s", user.id, exc)
    return found
