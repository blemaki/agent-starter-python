import pytest
from fastapi.testclient import TestClient

from token_server import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def set_env(monkeypatch):
    monkeypatch.setenv("LIVEKIT_URL", "wss://test.livekit.cloud")
    monkeypatch.setenv("LIVEKIT_API_KEY", "test-key")
    monkeypatch.setenv("LIVEKIT_API_SECRET", "test-secret-that-is-long-enough-32ch")


def test_token_endpoint_returns_token():
    resp = client.post(
        "/token",
        json={"identity": "user-123", "room_name": "session-abc", "user_name": "Alice"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert "token" in body
    assert len(body["token"]) > 20
    assert body["room_name"] == "session-abc"
    assert body["url"] == "wss://test.livekit.cloud"


def test_token_endpoint_missing_fields():
    resp = client.post("/token", json={"identity": "x"})
    assert resp.status_code == 422


def test_token_endpoint_blank_fields():
    resp = client.post(
        "/token",
        json={"identity": "  ", "room_name": "room", "user_name": "name"},
    )
    assert resp.status_code == 422


def test_health_endpoint():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_token_missing_env(monkeypatch):
    monkeypatch.delenv("LIVEKIT_API_KEY", raising=False)
    resp = client.post(
        "/token",
        json={"identity": "u", "room_name": "r", "user_name": "n"},
    )
    assert resp.status_code == 500
