from sqlalchemy.orm import Session

from db.setup import Interview


def save_interview(interview: Interview, db: Session) -> Interview:
    """Persist an Interview record and return it with its generated id."""
    try:
        db.add(interview)
        db.commit()
        db.refresh(interview)
        return interview
    except Exception as exc:
        db.rollback()
        raise exc


def get_interview(interview_id: int, db: Session) -> Interview | None:
    """Fetch a single Interview by its primary key. Returns None if not found."""
    return db.query(Interview).filter(Interview.id == interview_id).first()
