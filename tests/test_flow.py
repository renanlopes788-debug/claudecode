import io

from docx import Document
from sqlalchemy import select

from app.database import SessionLocal
from app.models import Application, Resume, User
from tests.conftest import register

JOB_TEXT = """Analista de Dados Pleno
Empresa: DataCorp
Buscamos analista com experiência em Python, SQL, Power BI e ETL.
Requisitos: Python, SQL, Power BI, estatística, comunicação.
Envie seu currículo para vagas@datacorp.com.br"""


def setup_profile(client):
    client.post(
        "/profile",
        data={
            "full_name": "Ana Souza",
            "headline": "Analista de Dados",
            "email": "ana@example.com",
            "phone": "(11) 99999-0000",
            "location": "São Paulo, SP",
            "summary": "Analista com 4 anos de experiência em dados.",
            "skills": "Excel, Python, SQL, Power BI, Tableau",
            "languages": "Inglês – avançado",
        },
    )
    client.post(
        "/profile/experiences",
        data={
            "company": "Loja X",
            "role": "Analista de BI",
            "start": "01/2022",
            "current": "true",
            "description": "Organizei planilhas de estoque\nCriei dashboards em Power BI com SQL",
            "achievements": "Reduzi o tempo de fechamento mensal em 30%",
        },
    )
    client.post(
        "/profile/educations",
        data={"institution": "USP", "degree": "Bacharelado", "field": "Estatística", "start": "2016", "end": "2020"},
    )


def test_register_requires_consent(client):
    r = client.post("/register", data={"name": "X", "email": "x@x.com", "password": "12345678"})
    assert r.status_code == 400
    assert "LGPD" in r.text


def test_pages_require_login(client):
    r = client.get("/resumes", follow_redirects=False)
    assert r.status_code == 303 and r.headers["location"] == "/login"


def test_login_logout(client):
    register(client)
    client.post("/logout")
    assert client.post("/login", data={"email": "ana@example.com", "password": "errada"}).status_code == 400
    r = client.post("/login", data={"email": "ANA@example.com", "password": "senha-forte-123"}, follow_redirects=False)
    assert r.status_code == 303
    assert "Olá, Ana" in client.get("/").text


def test_job_to_tailored_resume_and_send(client, sent_messages):
    register(client)
    setup_profile(client)

    r = client.post("/jobs", data={"description": JOB_TEXT}, follow_redirects=False)
    job_url = r.headers["location"]
    page = client.get(job_url).text
    assert "vagas@datacorp.com.br" in page

    r = client.post(job_url + "/generate", data={"template": "modern"}, follow_redirects=False)
    resume_url = r.headers["location"]
    with SessionLocal() as db:
        resume = db.get(Resume, int(resume_url.rsplit("/", 1)[1]))
        assert resume.source == "generated"
        assert resume.ats_score is not None
        # Competências mais aderentes à vaga vêm primeiro.
        assert resume.content["skills"][0].lower() in {"python", "sql", "power bi"}
        resume_id, job_id = resume.id, resume.job_id

    pdf = client.get(resume_url + "/pdf")
    assert pdf.headers["content-type"] == "application/pdf" and pdf.content.startswith(b"%PDF")
    docx = client.get(resume_url + "/docx")
    assert Document(io.BytesIO(docx.content)).paragraphs[0].text == "Ana Souza"

    compose = client.get(f"/applications/new?resume_id={resume_id}").text
    assert "Candidatura" in compose and "vagas@datacorp.com.br" in compose

    # Sem SMTP configurado o envio falha de forma controlada.
    r = client.post(
        "/applications",
        data={"to_email": "vagas@datacorp.com.br", "subject": "Candidatura", "body": "Olá", "resume_id": resume_id, "job_id": job_id},
        follow_redirects=False,
    )
    with SessionLocal() as db:
        assert db.scalars(select(Application)).one().status == "failed"

    client.post(
        "/settings",
        data={"smtp_host": "smtp.example.com", "smtp_port": "587", "smtp_user": "ana@example.com",
              "smtp_password": "app-pass", "tracking_enabled": "on", "cc_myself": "on", "follow_up_days": "5"},
    )
    app_url = r.headers["location"]
    client.post(app_url + "/send")
    assert len(sent_messages) == 1
    msg = sent_messages[0]
    assert msg["To"] == "vagas@datacorp.com.br" and msg["Cc"] == "ana@example.com"
    attachments = list(msg.iter_attachments())
    assert attachments[0].get_filename() == "Curriculo_Ana_Souza.pdf"
    html = msg.get_body(("html",)).get_content()
    assert "/t/o/" in html and "/t/r/" in html

    with SessionLocal() as db:
        app = db.scalars(select(Application)).one()
        assert app.status == "sent" and app.follow_up_at is not None
        token = app.tracking_token

    # O próprio usuário abrindo não conta como visualização.
    client.get(f"/t/o/{token}.gif")
    with SessionLocal() as db:
        assert db.scalars(select(Application)).one().opened_at is None

    client.post("/logout")
    assert client.get(f"/t/o/{token}.gif").headers["content-type"] == "image/gif"
    assert client.get(f"/t/r/{token}").content.startswith(b"%PDF")
    with SessionLocal() as db:
        app = db.scalars(select(Application)).one()
        assert app.status == "opened" and app.open_count == 1 and app.resume_view_count == 1
        kinds = [e.kind for e in app.events]
        assert kinds == ["created", "failed", "sent", "opened", "resume_viewed"]


def _docx_bytes() -> bytes:
    doc = Document()
    for line in [
        "Carlos Lima",
        "carlos@mail.com | (21) 98888-7777 | linkedin.com/in/carlos",
        "Resumo",
        "Desenvolvedor backend focado em APIs.",
        "Experiência",
        "Desenvolvedor na Empresa Y (2020-2024)",
        "- Construí APIs REST em Django",
        "Formação",
        "UFRJ - Ciência da Computação",
        "Habilidades",
        "Python, Django, PostgreSQL",
        "Idiomas",
        "Inglês fluente",
    ]:
        doc.add_paragraph(line)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_upload_edit_enrich_standardize_and_send_original(client, sent_messages):
    register(client)
    setup_profile(client)
    r = client.post(
        "/resumes/upload",
        files={"file": ("cv_carlos.docx", _docx_bytes(), "application/octet-stream")},
        data={"title": ""},
        follow_redirects=False,
    )
    url = r.headers["location"]
    with SessionLocal() as db:
        resume = db.get(Resume, int(url.rsplit("/", 1)[1]))
        assert resume.source == "uploaded"
        assert resume.content["full_name"] == "Carlos Lima"
        assert resume.content["contact"]["email"] == "carlos@mail.com"
        assert resume.content["skills"] == ["Python", "Django", "PostgreSQL"]
        assert resume.content["languages"] == ["Inglês fluente"]
        resume_id = resume.id

    assert "Carlos Lima" in client.get(url + "/edit").text
    client.post(
        url + "/edit",
        data={"title": "CV Carlos", "full_name": "Carlos Lima", "summary": "dev backend", "skills": "Python, Go",
              "exp-0-role": "Dev", "exp-0-company": "Y", "exp-0-bullets": "construí apis\nliderei squad"},
    )
    with SessionLocal() as db:
        resume = db.get(Resume, resume_id)
        assert resume.title == "CV Carlos" and resume.source == "edited"
        assert resume.content["experiences"][0]["bullets"] == ["construí apis", "liderei squad"]

    client.post(url + "/enrich", data={"instructions": ""})
    with SessionLocal() as db:
        content = db.get(Resume, resume_id).content
        assert "Power BI" in content["skills"]  # veio do perfil
        assert any(e["company"] == "Loja X" for e in content["experiences"])

    client.post(url + "/standardize", data={"template": "executive"})
    with SessionLocal() as db:
        resume = db.get(Resume, resume_id)
        assert resume.source == "standardized" and resume.template == "executive"
        assert resume.content["experiences"][0]["bullets"][0] == "Construí apis."

    client.post(
        "/settings",
        data={"smtp_host": "smtp.example.com", "smtp_port": "465", "smtp_user": "ana@example.com", "smtp_password": "x"},
    )
    client.post(
        "/applications",
        data={"to_email": "rh@empresa.com", "subject": "CV", "body": "Segue", "resume_id": resume_id,
              "attach_original": "true", "action": "send"},
    )
    att = list(sent_messages[0].iter_attachments())[0]
    assert att.get_filename() == "cv_carlos.docx"
    # Rastreamento desativado por padrão? Não: o padrão é ativado, mas sem link do PDF quando vai o original.
    assert "/t/r/" not in sent_messages[0].get_body(("html",)).get_content()


def test_upload_rejects_unknown_format(client):
    register(client)
    r = client.post("/resumes/upload", files={"file": ("cv.exe", b"MZ", "application/octet-stream")})
    assert "Formato não suportado" in r.text


def test_users_cannot_access_each_other(client):
    register(client)
    client.post("/resumes/from-profile", data={"template": "classic"})
    client.post("/logout")
    register(client, email="outro@example.com")
    assert client.get("/resumes/1").status_code == 404
    assert client.get("/resumes/1/pdf").status_code == 404


def test_schedule_and_scheduler_cycle(client, sent_messages, monkeypatch):
    from app.services import scheduler

    register(client)
    client.post(
        "/settings",
        data={"smtp_host": "smtp.example.com", "smtp_port": "587", "smtp_user": "ana@example.com", "smtp_password": "x"},
    )
    client.post(
        "/applications",
        data={"to_email": "rh@empresa.com", "subject": "CV", "body": "Segue", "action": "schedule",
              "scheduled_for": "2020-01-01T09:00"},
    )
    with SessionLocal() as db:
        assert db.scalars(select(Application)).one().status == "scheduled"
    stats = scheduler.run_cycle()
    assert stats["sent"] == 1 and len(sent_messages) == 1


def test_send_quota(client, sent_messages):
    register(client)
    with SessionLocal() as db:
        user = db.scalars(select(User)).one()
        user.plan = "free"
        db.commit()
    client.post(
        "/settings",
        data={"smtp_host": "smtp.example.com", "smtp_port": "587", "smtp_user": "ana@example.com", "smtp_password": "x"},
    )
    for _ in range(11):
        client.post("/applications", data={"to_email": "rh@empresa.com", "subject": "CV", "body": "Oi"})
    assert len(sent_messages) == 10
    with SessionLocal() as db:
        last = db.scalars(select(Application).order_by(Application.id.desc())).first()
        assert last.status == "failed" and "Limite" in last.error


def test_export_and_delete_account(client):
    register(client)
    setup_profile(client)
    data = client.get("/account/export").json()
    assert data["profile"]["full_name"] == "Ana Souza"
    assert data["profile"]["experiences"][0]["company"] == "Loja X"
    client.post("/account/delete", data={"password": "senha-forte-123"})
    with SessionLocal() as db:
        assert db.scalars(select(User)).first() is None


def test_smtp_password_is_encrypted(client):
    register(client)
    client.post("/settings", data={"smtp_host": "h", "smtp_password": "segredo"})
    with SessionLocal() as db:
        enc = db.scalars(select(User)).one().settings.smtp_password_enc
    assert enc and "segredo" not in enc
    from app.security import decrypt_secret

    assert decrypt_secret(enc) == "segredo"


def test_all_pages_render(client, sent_messages):
    register(client)
    setup_profile(client)
    job_url = client.post("/jobs", data={"description": JOB_TEXT}, follow_redirects=False).headers["location"]
    resume_url = client.post(job_url + "/generate", data={}, follow_redirects=False).headers["location"]
    app_url = client.post(
        "/applications", data={"to_email": "a@b.com", "subject": "s", "body": "b", "action": "draft"},
        follow_redirects=False,
    ).headers["location"]
    client.post(app_url + "/notes", data={"note": "ligar sexta"})
    client.post(app_url + "/status", data={"status": "interview"})
    for url in ["/", "/profile", "/jobs", "/jobs/new", job_url, "/resumes", "/resumes/new", resume_url,
                resume_url + "/edit", "/applications", "/applications?status=interview", "/applications/new",
                app_url, "/settings", "/plans"]:
        r = client.get(url)
        assert r.status_code == 200, url
    assert "ligar sexta" in client.get(app_url).text
    client.post("/plans/pro")
    assert "Plano atual" in client.get("/plans").text
