from types import SimpleNamespace

from app.models import Application
from app.schemas import ApplicationEmail, ResumeContent
from app.services import ai, ats, inbox, renderer


def test_keywords_and_match():
    kws = ats.extract_keywords("Requisitos: Python, SQL e Power BI. Python avançado. Conhecimento em SQL.")
    assert "python" in kws and "sql" in kws
    report = ats.match_report("Trabalhei com Python e Excel", ["python", "sql"])
    assert report == {"score": 50.0, "found": ["python"], "missing": ["sql"]}


def test_accents_are_normalized_for_matching():
    assert ats.match_report("Gestão de projetos", ["gestao de projetos"])["score"] == 100.0


def test_pdf_supports_portuguese_characters():
    content = ResumeContent(full_name="João Ávila", summary="Coordenação – ações “estratégicas” • resultados")
    for template in renderer.TEMPLATES:
        assert renderer.render_pdf(content, template).startswith(b"%PDF")


def test_default_email_is_formal():
    content = ResumeContent(full_name="Ana", skills=["Python", "SQL"])
    email = ai.default_email(content, "Analista", "DataCorp", "Marina")
    assert email.subject == "Candidatura – Analista – Ana"
    assert email.body.startswith("Prezado(a) Marina,") and "Atenciosamente" in email.body


def test_ai_used_when_key_present(monkeypatch):
    from app.config import get_settings

    calls = {}

    class FakeMessages:
        def parse(self, **kwargs):
            calls.update(kwargs)
            return SimpleNamespace(stop_reason="end_turn", parsed_output=ApplicationEmail(subject="S", body="B"))

    monkeypatch.setattr(get_settings(), "anthropic_api_key", "test")
    monkeypatch.setattr(ai, "_client", SimpleNamespace(beta=SimpleNamespace(messages=FakeMessages())))
    email, used = ai.write_application_email(ResumeContent(full_name="Ana"), "Dev", "X")
    assert used and email.subject == "S"
    assert calls["model"] == "claude-opus-5-5" and calls["output_format"] is ApplicationEmail


def test_ai_refusal_falls_back(monkeypatch):
    from app.config import get_settings

    class FakeMessages:
        def parse(self, **kwargs):
            return SimpleNamespace(stop_reason="refusal", parsed_output=None)

    monkeypatch.setattr(get_settings(), "anthropic_api_key", "test")
    monkeypatch.setattr(ai, "_client", SimpleNamespace(beta=SimpleNamespace(messages=FakeMessages())))
    email, used = ai.write_application_email(ResumeContent(full_name="Ana"), "Dev", "X")
    assert not used and "Ana" in email.subject


def test_reply_matching():
    a = Application(to_email="rh@empresa.com.br", message_id="<abc@gmail.com>")
    b = Application(to_email="jobs@outra.com", message_id="<def@gmail.com>")
    assert inbox.match_reply([a, b], "x@y.com", "<def@gmail.com>", "") is b
    assert inbox.match_reply([a, b], "maria@empresa.com.br", "", "") is a
    assert inbox.match_reply([a, b], "alguem@gmail.com", "", "") is None


def test_offline_job_analysis_reads_labels_and_ignores_noise():
    analysis, used = ai.analyze_job(
        "Analista de Sistemas Pleno\nEmpresa: TechBR\nLocal: Recife\nRequisitos: Python, AWS.\n"
        "Envie para talentos@techbr.com.br"
    )
    assert not used
    assert (analysis.company, analysis.location, analysis.contact_email) == ("TechBR", "Recife", "talentos@techbr.com.br")
    assert "python" in analysis.keywords and "aws" in analysis.keywords
    assert not any(k in analysis.keywords for k in ("envie", "pleno", "talentos", "techbr.com.br"))
