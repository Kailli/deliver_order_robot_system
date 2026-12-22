from typing import Annotated

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.database import Database
from app.models.identity import RoleName, User
from app.schemas.auth import AccessToken, LoginRequest, UserProfile
from app.services.auth import authenticate, issue_access_token, read_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])
bearer = HTTPBearer(auto_error=False)


def unauthorized() -> HTTPException:
    return HTTPException(
        401, "Invalid credentials", headers={"WWW-Authenticate": "Bearer"}
    )


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    db: Database,
) -> User:
    if credentials is None:
        raise unauthorized()
    try:
        user_id = read_access_token(credentials.credentials)
    except (jwt.InvalidTokenError, ValueError) as exc:
        raise unauthorized() from exc
    if not 1 <= user_id <= 2_147_483_647:
        raise unauthorized()
    user = db.get(User, user_id)
    if user is None or not user.active:
        raise unauthorized()
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_role(*roles: RoleName):
    def authorize(user: CurrentUser) -> User:
        if user.role_name not in roles:
            raise HTTPException(403, "Insufficient permissions")
        return user

    return authorize


@router.post("/login", responses={401: {"description": "Invalid credentials"}})
def login(request: LoginRequest, db: Database) -> AccessToken:
    user = authenticate(db, request.username, request.password.get_secret_value())
    if user is None:
        raise unauthorized()
    return AccessToken(access_token=issue_access_token(user))


@router.get("/me", response_model=UserProfile)
def profile(user: CurrentUser) -> User:
    return user
