"""
Phase 1 sign-in: neutral errors, the "Not grouped yet" incident and long-lived sessions.
Runs the real auth endpoints against a throwaway SQLite database (no Postgres needed).
"""
import asyncio
import os
from datetime import datetime, timedelta, timezone

import pytest

os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://user:pass@localhost/test")
os.environ.setdefault("MINIO_ENDPOINT", "http://localhost:9000")
os.environ.setdefault("MINIO_ACCESS_KEY", "test")
os.environ.setdefault("MINIO_SECRET_KEY", "test")
os.environ.setdefault("MINIO_BUCKET", "test")
os.environ.setdefault("VAULT_URL", "http://localhost:8200")
os.environ.setdefault("VAULT_TOKEN", "test")
os.environ.setdefault("SECRET_KEY", "test")

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.controllers import auth as auth_controller
from app.controllers import incident as incident_controller
from app.core.database import Base, get_db
from app.models.case import Case
from app.models.incident import Incident
from app.models.session import AuthSession
from app.models.user import User
from app.services import auth as auth_service

TABLES = [User.__table__, Case.__table__, Incident.__table__, AuthSession.__table__]
PASSWORD = "CorrectHorse1!"


@pytest.fixture()
def env(tmp_path):
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'test.db'}", poolclass=NullPool)

    async def create():
        async with engine.begin() as conn:
            await conn.run_sync(lambda c: Base.metadata.create_all(c, tables=TABLES))

    asyncio.run(create())
    Session = async_sessionmaker(engine, expire_on_commit=False)

    async def db_override():
        async with Session() as s:
            yield s

    app = FastAPI()
    app.include_router(auth_controller.router)
    app.include_router(incident_controller.router)
    app.dependency_overrides[get_db] = db_override

    def run(coro_fn):
        async def go():
            async with Session() as s:
                return await coro_fn(s)
        return asyncio.run(go())

    yield TestClient(app), run
    asyncio.run(engine.dispose())


def register(client, email="sam@example.com"):
    return client.post("/auth/register", json={"first_name": "Sam", "last_name": "Test", "email": email, "password": PASSWORD})


def login(client, email="sam@example.com", password=PASSWORD, device="iPhone"):
    return client.post("/auth/login", json={"email": email, "password": password, "device_name": device})


def bearer(token):
    return {"Authorization": f"Bearer {token}"}


def test_register_gives_the_case_a_hidden_not_grouped_yet_incident(env):
    client, run = env
    user_id = register(client).json()["user_id"]

    incidents = run(lambda s: s.execute(select(Incident).join(Case).where(Case.user_id == user_id)))
    incidents = incidents.scalars().all()
    assert [(i.description, i.is_ungrouped) for i in incidents] == [("Not grouped yet", True)]

    tokens = login(client).json()
    case_id = incidents[0].case_id
    listed = client.get(f"/incidents/?case_id={case_id}", headers=bearer(tokens["access_token"])).json()
    assert listed[0]["is_ungrouped"] is True


def test_registering_a_used_email_says_nothing_about_the_account(env):
    client, _ = env
    register(client)
    response = register(client)
    assert response.status_code == 400
    assert response.json()["detail"] == "We couldn't create an account with these details"


def test_every_failed_sign_in_looks_the_same(env):
    client, run = env
    register(client)
    register(client, "off@example.com")

    async def disable(s):
        user = (await s.execute(select(User).where(User.email == "off@example.com"))).scalar_one()
        user.account_status = False
        await s.commit()
    run(disable)

    answers = [
        login(client, password="wrong"),
        login(client, email="nobody@example.com"),
        login(client, email="off@example.com"),
    ]
    assert {r.status_code for r in answers} == {401}
    assert {r.json()["detail"] for r in answers} == {"Invalid email or password"}


def test_login_gives_a_refresh_token_that_rotates(env):
    client, _ = env
    register(client)
    first = login(client).json()
    assert first["refresh_token"] and first["expires_in"] == 30 * 60
    assert client.get("/auth/me", headers=bearer(first["access_token"])).status_code == 200

    second = client.post("/auth/refresh", json={"refresh_token": first["refresh_token"]})
    assert second.status_code == 200
    second = second.json()
    assert second["refresh_token"] != first["refresh_token"]
    assert client.get("/auth/me", headers=bearer(second["access_token"])).status_code == 200
    # the new refresh token works again
    assert client.post("/auth/refresh", json={"refresh_token": second["refresh_token"]}).status_code == 200


def test_old_refresh_token_works_briefly_then_dies(env):
    client, run = env
    register(client)
    first = login(client).json()
    client.post("/auth/refresh", json={"refresh_token": first["refresh_token"]})

    # Within the grace period (lost answer on a bad connection) the old token still works
    assert client.post("/auth/refresh", json={"refresh_token": first["refresh_token"]}).status_code == 200

    async def age(s):
        session = (await s.execute(select(AuthSession))).scalar_one()
        session.rotated_at = datetime.now(timezone.utc) - timedelta(minutes=10)
        await s.commit()
    run(age)
    # The newest rotation made `first` two steps old, and the grace has passed
    assert client.post("/auth/refresh", json={"refresh_token": first["refresh_token"]}).status_code == 401


def test_refresh_moves_the_expiry_forward(env):
    client, run = env
    register(client)
    first = login(client).json()

    async def nearly_expired(s):
        session = (await s.execute(select(AuthSession))).scalar_one()
        session.expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
        await s.commit()
    run(nearly_expired)
    client.post("/auth/refresh", json={"refresh_token": first["refresh_token"]})

    session = run(lambda s: s.execute(select(AuthSession))).scalar_one()
    expires = session.expires_at.replace(tzinfo=timezone.utc) if session.expires_at.tzinfo is None else session.expires_at
    assert expires > datetime.now(timezone.utc) + timedelta(days=179)


def test_expired_refresh_token_is_refused(env):
    client, run = env
    register(client)
    first = login(client).json()

    async def expire(s):
        session = (await s.execute(select(AuthSession))).scalar_one()
        session.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
        await s.commit()
    run(expire)
    answer = client.post("/auth/refresh", json={"refresh_token": first["refresh_token"]})
    assert answer.status_code == 401
    assert answer.json()["detail"] == "Invalid or expired token"


def test_logout_stops_both_tokens_of_that_device(env):
    client, _ = env
    register(client)
    tokens = login(client).json()
    assert client.post("/auth/logout", json={"refresh_token": tokens["refresh_token"]}).status_code == 204
    assert client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]}).status_code == 401
    assert client.get("/auth/me", headers=bearer(tokens["access_token"])).status_code == 401
    # signing out twice is fine
    assert client.post("/auth/logout", json={"refresh_token": tokens["refresh_token"]}).status_code == 204


def test_a_lost_phone_can_be_signed_out_from_another_device(env):
    client, _ = env
    register(client)
    phone = login(client, device="iPhone").json()
    laptop = login(client, device="Laptop").json()

    listed = client.get("/auth/sessions", headers=bearer(laptop["access_token"])).json()
    assert {(s["device_name"], s["current"]) for s in listed} == {("iPhone", False), ("Laptop", True)}

    phone_id = next(s["session_id"] for s in listed if s["device_name"] == "iPhone")
    assert client.delete(f"/auth/sessions/{phone_id}", headers=bearer(laptop["access_token"])).status_code == 204

    assert client.get("/auth/me", headers=bearer(phone["access_token"])).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": phone["refresh_token"]}).status_code == 401
    assert client.get("/auth/me", headers=bearer(laptop["access_token"])).status_code == 200


def test_nobody_can_sign_out_someone_elses_device(env):
    client, _ = env
    register(client)
    register(client, "other@example.com")
    mine = login(client).json()
    theirs = login(client, email="other@example.com").json()
    their_id = client.get("/auth/sessions", headers=bearer(theirs["access_token"])).json()[0]["session_id"]

    assert client.delete(f"/auth/sessions/{their_id}", headers=bearer(mine["access_token"])).status_code == 404
    assert client.get("/auth/me", headers=bearer(theirs["access_token"])).status_code == 200


def test_tokens_from_before_sessions_still_work(env):
    client, run = env
    user_id = register(client).json()["user_id"]
    old_style = auth_service.create_access_token(user_id, "sam@example.com")
    assert client.get("/auth/me", headers=bearer(old_style)).status_code == 200
