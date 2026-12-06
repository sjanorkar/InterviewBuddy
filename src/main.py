from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from db import Interview, User, get_db, init_db
from models.model import HealthResponse, InterviewRequest, InterviewResponse, QuestionResponse, UserRequest, UserResponse, ValidateRequest, ValidateResponse
from db.interview import save_interview, get_interview
from db.user import save_user, get_user
from llm.gemma import generate_questions, validate_answer

app = FastAPI(
    title="InterviewBuddy API",
    description="Generate interview questions tailored to a role, company, and job description.",
    version="0.1.0",
)

init_db()
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/", include_in_schema=False)
def ui() -> FileResponse:
    return FileResponse("static/index.html")

# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/health", response_model=HealthResponse, tags=["System"])
def health() -> HealthResponse:
    """Return a simple liveness check."""
    return HealthResponse(status="ok", message="InterviewBuddy is running.")


@app.get("/question", response_model=QuestionResponse, tags=["Interview"])
def get_questions(
    interview_id: int = Query(..., description="ID of the interview record"),
    db: Session = Depends(get_db),
) -> QuestionResponse:
    """Generate interview questions using an LLM for the given role, company, and job description."""
    try:
        interview = get_interview(interview_id=interview_id, db=db)
        if not interview:
            raise HTTPException(status_code=404, detail="Interview not found")
        questions = generate_questions(role=interview.role, company=interview.company, jd=interview.jd)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"LLM unavailable: {exc}") from exc
    return QuestionResponse(role=interview.role, company=interview.company, questions=questions)


@app.post("/interview", response_model=InterviewResponse, status_code=201, tags=["Interview"])
def create_interview(
    request: InterviewRequest,
    db: Session = Depends(get_db),
) -> InterviewResponse:
    """
    Create an interview session, persist it to the database, and return the saved record.

    Accepts a JSON body with **role**, **company**, and **jd** (job description).
    """

    record = Interview(
        user_id=request.user_id,
        role=request.role,
        company=request.company,
        jd=request.jd,
    )

    try:
        response = save_interview(record, db)
        return InterviewResponse(
            id=response.id,
            user_id=response.user_id,
            db_status="saved",
            created_at=response.created_at,
            updated_at=response.updated_at,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save interview: {exc}") from exc


@app.post("/user", response_model=UserResponse, status_code=201, tags=["User"])
def create_user(
    request: UserRequest,
    db: Session = Depends(get_db),
) -> UserResponse:
    """Create a user and persist their details to the database."""
    record = User(
        name=request.name,
        company=request.company,
        designation=request.designation,
    )
    try:
        saved = save_user(record, db)
        return UserResponse(
            id=saved.id,
            name=saved.name,
            company=saved.company,
            designation=saved.designation,
            db_status="saved",
            created_at=saved.created_at,
            updated_at=saved.updated_at,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save user: {exc}") from exc


@app.get("/user/{user_id}", response_model=UserResponse, tags=["User"])
def read_user(
    user_id: int,
    db: Session = Depends(get_db),
) -> UserResponse:
    """Fetch a user's details by their id."""
    user = get_user(user_id=user_id, db=db)
    if user is None:
        raise HTTPException(status_code=404, detail=f"User {user_id} not found")
    return UserResponse(
        id=user.id,
        name=user.name,
        company=user.company,
        designation=user.designation,
        db_status="found",
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@app.post("/validate", response_model=ValidateResponse, tags=["Interview"])
def validate(request: ValidateRequest) -> ValidateResponse:
    """
    Validate a candidate's interview answer using an LLM.

    Returns the original answer's rating out of 10 and a refined version
    rewritten with clear English and modern technical buzzwords.
    """
    try:
        result = validate_answer(question=request.question, answer=request.answer)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"LLM unavailable: {exc}") from exc

    return ValidateResponse(
        question=request.question,
        original_answer=request.answer,
        rating=result["rating"],
        refined_answer=result["refined"],
    )

    
