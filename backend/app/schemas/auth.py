from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    SecretStr,
    StringConstraints,
    field_validator,
)

from app.models.identity import RoleName

Username = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True, to_lower=True, pattern=r"^[a-zA-Z0-9_.-]{3,64}$"
    ),
]


class LoginRequest(BaseModel):
    username: Username
    password: SecretStr

    @field_validator("password")
    @classmethod
    def validate_password(cls, password: SecretStr) -> SecretStr:
        if not 1 <= len(password.get_secret_value()) <= 128:
            raise ValueError("Password must contain between 1 and 128 characters")
        return password


class AccessToken(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"


class UserProfile(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    role_name: RoleName
