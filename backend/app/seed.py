import argparse
from getpass import getpass

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_engine
from app.models.identity import RoleName, User
from app.schemas.auth import LoginRequest
from app.services.auth import password_hasher


def main() -> None:
    parser = argparse.ArgumentParser(description="Provision a local application user")
    parser.add_argument("username")
    parser.add_argument("role", choices=list(RoleName))
    args = parser.parse_args()
    password = getpass("Password: ")
    if not 12 <= len(password) <= 128:
        parser.error("Password must contain between 12 and 128 characters")
    if password != getpass("Confirm password: "):
        parser.error("Passwords do not match")
    try:
        request = LoginRequest(username=args.username, password=password)
    except ValueError:
        parser.error(
            "Use 3–64 letters, digits, dots, underscores, or hyphens for the username"
        )
    with Session(get_engine()) as db:
        db.add(
            User(
                username=request.username,
                password_hash=password_hasher.hash(password),
                role_name=args.role,
            )
        )
        try:
            db.commit()
        except IntegrityError:
            parser.exit(
                1, "Could not create user. Apply migrations and check the username.\n"
            )
    print(f"Created {args.role} user {request.username}")


if __name__ == "__main__":
    main()
