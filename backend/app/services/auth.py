from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.identity import User
from app.repositories.users import find_user_by_name

password_hasher = PasswordHash.recommended()
TOKEN_ISSUER = "deliver-order-robot-system"
TOKEN_AUDIENCE = "deliver-order-robot-api"


def authenticate(session: Session, username: str, password: str) -> User | None:
    user = find_user_by_name(session, username)
    if user is None:
        password_hasher.hash(password)
        return None
    if not password_hasher.verify(password, user.password_hash) or not user.active:
        return None
    return user


def issue_access_token(user: User) -> str:
    now = datetime.now(UTC)
    return jwt.encode(
        {
            "sub": str(user.id),
            "iss": TOKEN_ISSUER,
            "aud": TOKEN_AUDIENCE,
            "iat": now,
            "exp": now + timedelta(minutes=30),
        },
        get_settings().jwt_secret.get_secret_value(),
        algorithm="HS256",
    )


def read_access_token(token: str) -> int:
    claims = jwt.decode(
        token,
        get_settings().jwt_secret.get_secret_value(),
        algorithms=["HS256"],
        audience=TOKEN_AUDIENCE,
        issuer=TOKEN_ISSUER,
        options={"require": ["sub", "iat", "exp", "iss", "aud"]},
    )
    return int(claims["sub"])
