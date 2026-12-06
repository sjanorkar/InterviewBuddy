from pydantic import BaseModel
from datetime import datetime
# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------

class HealthResponse(BaseModel):
    status: str
    message: str


class InterviewRequest(BaseModel):
    user_id: int
    role: str
    company: str
    jd: str
    type: str


class QuestionResponse(BaseModel):
    role: str
    company: str
    questions: list[str]


class InterviewResponse(BaseModel):
    id: int
    user_id: int
    db_status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class UserRequest(BaseModel):
    name: str
    company: str
    designation: str


class UserResponse(BaseModel):
    id: int
    name: str
    company: str
    designation: str
    db_status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ValidateRequest(BaseModel):
    question: str
    answer: str


class ValidateResponse(BaseModel):
    question: str
    original_answer: str
    rating: int
    refined_answer: str
