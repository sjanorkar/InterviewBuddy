from sqlalchemy.orm import Session

from db.setup import User


def save_user(user: User, db: Session) -> User:
    """Persist a User record and return it with its generated id."""
    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except Exception as exc:
        db.rollback()
        raise exc


def get_user(user_id: int, db: Session) -> User | None:
    """Fetch a single User by its primary key. Returns None if not found."""
    return db.query(User).filter(User.id == user_id).first()
