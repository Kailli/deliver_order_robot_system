from collections.abc import Iterator

import pytest
from app.core.config import get_settings
from app.core.database import get_db
from app.main import app
from app.models.identity import Base, Role, RoleName, User
from app.services.auth import password_hasher
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

PASSWORD = "dev-fixture-value"


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setenv("DATABASE_URL", "sqlite://")
    monkeypatch.setenv("JWT_SECRET", "test-fixture-signing-key-longer-than-32-bytes")
    get_settings.cache_clear()
    engine = create_engine(
        "sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(engine)
    hashed = password_hasher.hash(PASSWORD)
    with Session(engine) as session:
        session.add_all(Role(name=role) for role in RoleName)
        session.flush()
        session.add_all(
            [
                User(
                    username="sample-admin",
                    role_name=RoleName.ADMIN,
                    password_hash=hashed,
                ),
                User(
                    username="sample-diner",
                    role_name=RoleName.CUSTOMER,
                    password_hash=hashed,
                ),
                User(
                    username="inactive-user",
                    role_name=RoleName.KITCHEN,
                    password_hash=hashed,
                    active=False,
                ),
            ]
        )
        session.commit()

    def override_db() -> Iterator[Session]:
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_db] = override_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db)
        engine.dispose()
        get_settings.cache_clear()


def sign_in(client: TestClient, username: str) -> dict[str, str]:
    response = client.post(
        "/api/v1/auth/login", json={"username": username, "password": PASSWORD}
    )
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_login_returns_current_profile(client: TestClient) -> None:
    response = client.get("/api/v1/auth/me", headers=sign_in(client, "SAMPLE-ADMIN"))
    assert response.status_code == 200
    assert response.json() == {
        "id": 1,
        "username": "sample-admin",
        "role_name": "admin",
    }


@pytest.mark.parametrize(
    ("username", "password"),
    [
        ("sample-admin", "wrong-password"),
        ("missing-user", PASSWORD),
        ("inactive-user", PASSWORD),
    ],
)
def test_invalid_login(client: TestClient, username: str, password: str) -> None:
    response = client.post(
        "/api/v1/auth/login", json={"username": username, "password": password}
    )
    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"


def test_kitchen_role_guard(client: TestClient) -> None:
    endpoint = "/api/v1/kitchen/access"
    assert client.get(endpoint).status_code == 401
    assert (
        client.get(endpoint, headers=sign_in(client, "sample-admin")).status_code == 200
    )
    assert (
        client.get(endpoint, headers=sign_in(client, "sample-diner")).status_code == 403
    )


def test_invalid_token(client: TestClient) -> None:
    response = client.get(
        "/api/v1/auth/me", headers={"Authorization": "Bearer invalid"}
    )
    assert response.status_code == 401


def test_health(client: TestClient) -> None:
    assert client.get("/health/live").json() == {"status": "ok"}
    assert client.get("/health/ready").json() == {"status": "ready"}
