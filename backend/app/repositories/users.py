from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.identity import User


def find_user_by_name(session: Session, username: str) -> User | None:
    return session.scalar(select(User).where(User.username == username))
