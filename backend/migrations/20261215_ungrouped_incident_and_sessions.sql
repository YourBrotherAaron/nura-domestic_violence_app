-- Phase 1 (15 Dec 2026). Safe to run more than once.

-- 1. "Not grouped yet": one hidden incident per case for entries without an event.
ALTER TABLE incident
    ADD COLUMN IF NOT EXISTS is_ungrouped BOOLEAN NOT NULL DEFAULT FALSE;

-- Every existing case gets one too
INSERT INTO incident (case_id, description, is_ungrouped)
SELECT c.case_id, 'Not grouped yet', TRUE
FROM cases c
WHERE NOT EXISTS (
    SELECT 1 FROM incident i WHERE i.case_id = c.case_id AND i.is_ungrouped
);

-- 2. Long-lived sign-in: one row per signed-in device (see backend/app/models/session.py)
CREATE TABLE IF NOT EXISTS auth_session (
    session_id           SERIAL PRIMARY KEY,
    user_id              INTEGER NOT NULL REFERENCES app_user(user_id),
    token_hash           VARCHAR(64) NOT NULL UNIQUE,
    previous_token_hash  VARCHAR(64),
    rotated_at           TIMESTAMPTZ,
    device_name          VARCHAR(100),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_used_at         TIMESTAMPTZ,
    expires_at           TIMESTAMPTZ NOT NULL,
    revoked_at           TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS ix_auth_session_user_id ON auth_session (user_id);
CREATE INDEX IF NOT EXISTS ix_auth_session_previous_token_hash ON auth_session (previous_token_hash);
