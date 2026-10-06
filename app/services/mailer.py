"""Envio de e-mails via SMTP do próprio usuário (Gmail, Outlook, domínio próprio...)."""

import html
import smtplib
import ssl
from dataclasses import dataclass
from email.message import EmailMessage
from email.utils import formataddr, make_msgid


@dataclass
class SMTPConfig:
    host: str
    port: int
    user: str
    password: str
    use_ssl: bool = False
    from_name: str = ""
    from_email: str = ""

    @property
    def sender(self) -> str:
        return self.from_email or self.user


@dataclass
class Attachment:
    filename: str
    data: bytes
    mimetype: str = "application/pdf"


class MailError(RuntimeError):
    pass


def text_to_html(body: str) -> str:
    paragraphs = [p.strip() for p in body.split("\n\n") if p.strip()]
    return "".join(f"<p>{html.escape(p).replace(chr(10), '<br>')}</p>" for p in paragraphs)


def build_message(
    cfg: SMTPConfig,
    to: str,
    subject: str,
    body: str,
    attachments: list[Attachment] | None = None,
    cc: str = "",
    reply_to: str = "",
    tracking_pixel_url: str = "",
    online_resume_url: str = "",
) -> EmailMessage:
    msg = EmailMessage()
    msg["From"] = formataddr((cfg.from_name, cfg.sender)) if cfg.from_name else cfg.sender
    msg["To"] = to
    if cc:
        msg["Cc"] = cc
    if reply_to:
        msg["Reply-To"] = reply_to
    msg["Subject"] = subject
    domain = cfg.sender.split("@")[-1] if "@" in cfg.sender else None
    msg["Message-ID"] = make_msgid(domain=domain)

    text = body
    html_body = text_to_html(body)
    if online_resume_url:
        text += f"\n\nCurrículo online: {online_resume_url}"
        html_body += f'<p><a href="{html.escape(online_resume_url)}">Visualizar currículo online</a></p>'
    if tracking_pixel_url:
        html_body += f'<img src="{html.escape(tracking_pixel_url)}" width="1" height="1" alt="" style="display:none">'
    msg.set_content(text)
    msg.add_alternative(f"<html><body>{html_body}</body></html>", subtype="html")
    for att in attachments or []:
        maintype, _, subtype = att.mimetype.partition("/")
        msg.add_attachment(att.data, maintype=maintype, subtype=subtype, filename=att.filename)
    return msg


def send(cfg: SMTPConfig, msg: EmailMessage) -> None:
    if not (cfg.host and cfg.user and cfg.password):
        raise MailError("Configure o servidor SMTP em Configurações antes de enviar.")
    context = ssl.create_default_context()
    try:
        if cfg.use_ssl or cfg.port == 465:
            with smtplib.SMTP_SSL(cfg.host, cfg.port, context=context, timeout=30) as server:
                server.login(cfg.user, cfg.password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(cfg.host, cfg.port, timeout=30) as server:
                server.starttls(context=context)
                server.login(cfg.user, cfg.password)
                server.send_message(msg)
    except smtplib.SMTPAuthenticationError as exc:
        raise MailError(
            "Falha de autenticação SMTP. No Gmail, use uma 'senha de app' (Conta Google → Segurança)."
        ) from exc
    except (smtplib.SMTPException, OSError) as exc:
        raise MailError(f"Erro ao enviar e-mail: {exc}") from exc
