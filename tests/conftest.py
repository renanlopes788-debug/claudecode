import os
import tempfile
from pathlib import Path

_tmp = Path(tempfile.mkdtemp(prefix="curriculopro-tests-"))
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp / 'test.db'}"
os.environ["STORAGE_DIR"] = str(_tmp / "files")
os.environ["ENABLE_SCHEDULER"] = "false"
os.environ["ANTHROPIC_API_KEY"] = ""
os.environ["SECRET_KEY"] = "test-secret"
os.environ["PUBLIC_BASE_URL"] = "http://testserver"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture()
def client():
    Base.metadata.drop_all(bind=engine)
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def sent_messages(monkeypatch):
    """Substitui o SMTP real por uma lista em memória."""
    messages = []
    from app.services import mailer

    monkeypatch.setattr(mailer, "send", lambda cfg, msg: messages.append(msg))
    return messages


def register(client, email="ana@example.com", password="senha-forte-123", name="Ana Souza"):
    r = client.post(
        "/register", data={"name": name, "email": email, "password": password, "consent": "true"}, follow_redirects=False
    )
    assert r.status_code == 303, r.text
    return r
