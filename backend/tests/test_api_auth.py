import pytest
from fastapi.testclient import TestClient
from app.main import app


client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200


@pytest.mark.parametrize("endpoint", [
    "/api/auth/me",
    "/api/groups",
    "/api/expenses",
    "/api/settlements",
    "/api/dashboard",
    "/api/reports",
    "/api/ai/insights"
])
def test_protected_endpoints(endpoint):
    response = client.get(endpoint)
    assert response.status_code == 401


def test_unauthorized_ai_chat():
    response = client.post(
        "/api/ai/chat",
        json={"message": "Show my expenses"}
    )
    assert response.status_code == 401


def test_unauthorized_group_creation():
    response = client.post(
        "/api/groups",
        json={
            "name": "Test Group",
            "description": "Unauthorized request"
        }
    )
    assert response.status_code == 401


def test_unauthorized_expense_creation():
    response = client.post(
        "/api/expenses",
        json={}
    )
    assert response.status_code == 401


def test_unauthorized_settlement_creation():
    response = client.post(
        "/api/settlements",
        json={}
    )
    assert response.status_code == 401
