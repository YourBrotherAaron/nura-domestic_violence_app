"""
Long-lived sign-in for the Nura app (decision 2 in the project's to-do document).

Someone recording evidence must never be stopped by a login screen, so a device stays signed in
until the person signs out. The device gets two tokens:
  - an access token (JWT, ACCESS_TOKEN_EXPIRE_MINUTES) for every API call
  - a refresh token (random, REFRESH_TOKEN_EXPIRE_DAYS) to get a new access token
Every refresh returns a new refresh token and moves its expiry forward (sliding), so a device
that opens the app at least once in that window never has to sign in again.

Only a SHA-256 hash of a refresh token is stored. Revoking a session signs that device out,
also its current access token (see get_current_user in services/auth.py).
"""
import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.session import AuthSession
from app.models.user import User

# A refresh whose answer never reached the phone (bad connection) can be retried with the old
# token for this long; after that the old token is dead.
ROTATION_GRACE = timedelta(minutes=2)


class InvalidRefreshToken(ValueError):
    pass


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _aware(dt: datetime | None) -> datetime | None:
    # SQLite (tests) hands back naive datetimes; treat them as UTC.
    if dt is not None and dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def hash_token(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


def _new_token() -> str:
    return secrets.token_urlsafe(48)


def _expiry() -> datetime:
    return _now() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)


async def create_session(db: AsyncSession, user_id: int, device_name: str | None = None) -> tuple[AuthSession, str]:
    raw = _new_token()
    session = AuthSession(
        user_id=user_id,
        token_hash=hash_token(raw),
        device_name=(device_name or None),
        last_used_at=_now(),
        expires_at=_expiry(),
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session, raw


async def _find_usable(db: AsyncSession, raw: str) -> AuthSession:
    token_hash = hash_token(raw)
    result = await db.execute(select(AuthSession).where(AuthSession.token_hash == token_hash))
    session = result.scalar_one_or_none()
    if session is None:
        # The token from just before the last rotation, within the grace period
        result = await db.execute(select(AuthSession).where(AuthSession.previous_token_hash == token_hash))
        session = result.scalar_one_or_none()
        if session is None or session.rotated_at is None or _now() - _aware(session.rotated_at) > ROTATION_GRACE:
            raise InvalidRefreshToken()
    if session.revoked_at is not None or _aware(session.expires_at) <= _now():
        raise InvalidRefreshToken()
    return session


async def rotate(db: AsyncSession, raw: str) -> tuple[AuthSession, User, str]:
    """Checks a refresh token and swaps it for a new one. Raises InvalidRefreshToken."""
    session = await _find_usable(db, raw)
    user = await db.get(User, session.user_id)
    if user is None or not user.account_status:
        raise InvalidRefreshToken()
    new_raw = _new_token()
    session.previous_token_hash = session.token_hash
    session.token_hash = hash_token(new_raw)
    session.rotated_at = _now()
    session.last_used_at = _now()
    session.expires_at = _expiry()
    await db.commit()
    return session, user, new_raw


async def revoke_by_token(db: AsyncSession, raw: str) -> None:
    """Sign out this device. Quietly does nothing for an unknown token."""
    try:
        session = await _find_usable(db, raw)
    except InvalidRefreshToken:
        return
    session.revoked_at = _now()
    await db.commit()


async def is_active(db: AsyncSession, session_id: int, user_id: int) -> bool:
    session = await db.get(AuthSession, session_id)
    return (
        session is not None
        and session.user_id == user_id
        and session.revoked_at is None
        and _aware(session.expires_at) > _now()
    )


async def list_sessions(db: AsyncSession, user_id: int) -> list[AuthSession]:
    result = await db.execute(
        select(AuthSession)
        .where(AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None))
        .order_by(AuthSession.last_used_at.desc())
    )
    return [s for s in result.scalars().all() if _aware(s.expires_at) > _now()]


async def revoke_session(db: AsyncSession, user_id: int, session_id: int) -> None:
    """Sign out one of the user's devices, e.g. a lost or taken phone. Raises ValueError if not theirs."""
    session = await db.get(AuthSession, session_id)
    if session is None or session.user_id != user_id or session.revoked_at is not None:
        raise ValueError("Session not found")
    session.revoked_at = _now()
    await db.commit()
