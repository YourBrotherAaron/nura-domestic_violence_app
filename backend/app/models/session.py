from datetime import datetime
from sqlalchemy import String, Integer, ForeignKey, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class AuthSession(Base):
    """
    One signed-in device. It holds the hash of the device's refresh token, never the token itself.

    The refresh token slides: every use gives the device a new one and moves expires_at
    REFRESH_TOKEN_EXPIRE_DAYS ahead, so a phone that opens the app now and then stays signed in.
    Revoking a session (sign out, or signing a lost phone out from another device) also stops
    its access tokens, because they carry the session id ("sid").
    """
    __tablename__ = "auth_session"

    session_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("app_user.user_id"), nullable=False, index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    # The token before the last rotation, accepted for a short grace period so a refresh whose
    # answer got lost on a bad connection does not sign the person out.
    previous_token_hash: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    rotated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    device_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    last_used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
