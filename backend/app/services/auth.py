from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import User
from app.models.case import Case
from app.models.incident import Incident
from app.models.schemas import UserCreate
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta, timezone
from app.config import settings
from app.core.database import get_db
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from app.services import session as session_service

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# The same message for every failed sign-in or registration, so an answer never tells someone
# whether an email has a Nura account (decision 3 in the project's to-do document).
LOGIN_FAILED = "Invalid email or password"
REGISTER_FAILED = "We couldn't create an account with these details"
INVALID_TOKEN = "Invalid or expired token"

# The "Not grouped yet" incident every case gets (decision 1).
UNGROUPED_DESCRIPTION = "Not grouped yet"

# Checked when the email is unknown, so a failed sign-in takes as long either way.
_DUMMY_HASH = None

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(user_id: int, email: str, session_id: int | None = None) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": str(user_id),
        "email": email,
        "exp": expire
    }
    if session_id is not None:
        # Ties the token to its device session, so signing that device out stops it at once.
        payload["sid"] = session_id
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

async def register_user(db: AsyncSession, data: UserCreate) -> User:
    result = await db.execute(select(User).where(User.email == data.email))
    existing = result.scalar_one_or_none()
    if existing:
        raise ValueError(REGISTER_FAILED)

    user = User(
        first_name=data.first_name,
        last_name=data.last_name,
        email=data.email,
        password_hash=hash_password(data.password),
        phone_number=data.phone_number,
    )
    db.add(user)
    await db.flush()  # Get the user_id without committing yet

    # Automatically create a default case for the new user
    case = Case(
        user_id=user.user_id,
        case_title=f"My Case",
        description="Default case created on registration",
        status="open"
    )
    db.add(case)
    await db.flush()

    # Entries saved without an event go here; the app shows them as "Not grouped yet"
    db.add(Incident(case_id=case.case_id, description=UNGROUPED_DESCRIPTION, is_ungrouped=True))
    await db.commit()
    await db.refresh(user)
    return user

async def authenticate(db: AsyncSession, email: str, password: str) -> User:
    """The user for this email and password. Raises ValueError(LOGIN_FAILED) for every failure:
    unknown email, wrong password or a disabled account all look the same from outside."""
    global _DUMMY_HASH
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if user is None:
        if _DUMMY_HASH is None:
            _DUMMY_HASH = hash_password("nura-timing-equaliser")
        verify_password(password, _DUMMY_HASH)
        raise ValueError(LOGIN_FAILED)
    if not verify_password(password, user.password_hash) or not user.account_status:
        raise ValueError(LOGIN_FAILED)
    return user

async def login_user(db: AsyncSession, email: str, password: str, device_name: str | None = None) -> dict:
    """Signs a device in: an access token plus a long-lived refresh token (services/session.py)."""
    user = await authenticate(db, email, password)
    session, refresh_token = await session_service.create_session(db, user.user_id, device_name)
    return token_pair(user, session.session_id, refresh_token)

async def refresh_login(db: AsyncSession, refresh_token: str) -> dict:
    """Swaps a refresh token for a new pair. Raises ValueError(INVALID_TOKEN)."""
    try:
        session, user, new_refresh = await session_service.rotate(db, refresh_token)
    except session_service.InvalidRefreshToken:
        raise ValueError(INVALID_TOKEN)
    return token_pair(user, session.session_id, new_refresh)

def token_pair(user: User, session_id: int, refresh_token: str) -> dict:
    return {
        "access_token": create_access_token(user.user_id, user.email, session_id),
        "token_type": "bearer",
        "refresh_token": refresh_token,
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    }

def current_session_id(token: str) -> int | None:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None
    sid = payload.get("sid")
    return int(sid) if sid is not None else None

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail=INVALID_TOKEN)
    except JWTError:
        raise HTTPException(status_code=401, detail=INVALID_TOKEN)

    result = await db.execute(select(User).where(User.user_id == int(user_id)))
    user = result.scalar_one_or_none()

    # One answer for every reason, so a token never tells more than "sign in again"
    if not user or not user.account_status:
        raise HTTPException(status_code=401, detail=INVALID_TOKEN)

    # A token from a device that was signed out stops working at once, not when it expires
    sid = payload.get("sid")
    if sid is not None and not await session_service.is_active(db, int(sid), user.user_id):
        raise HTTPException(status_code=401, detail=INVALID_TOKEN)

    return user
