from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field


# --- Auth & Users ---
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: Literal["intern", "mentor"] = "intern"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Tasks (Kanban) ---
TaskStatus = Literal["todo", "in_progress", "in_review", "done"]
TaskPriority = Literal["low", "medium", "high"]


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str = ""
    status: TaskStatus = "todo"
    priority: TaskPriority = "medium"
    due_date: Optional[str] = None
    intern_id: Optional[int] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[str] = None


class TaskOut(BaseModel):
    id: int
    intern_id: int
    title: str
    description: str
    status: str
    priority: str
    due_date: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Weekly Reports & Feedback ---
ReportStatus = Literal["submitted", "reviewed", "needs_revision"]


class FeedbackOut(BaseModel):
    id: int
    report_id: int
    mentor_id: int
    comment: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ReportCreate(BaseModel):
    week_label: str = Field(..., min_length=2, max_length=50)
    markdown_content: str = Field(..., min_length=5)


class ReportStatusUpdate(BaseModel):
    status: ReportStatus


class FeedbackCreate(BaseModel):
    comment: str = Field(..., min_length=2)
    status: Optional[ReportStatus] = None


class ReportOut(BaseModel):
    id: int
    intern_id: int
    week_label: str
    markdown_content: str
    status: str
    submitted_at: datetime
    feedbacks: list[FeedbackOut] = []

    model_config = {"from_attributes": True}


# --- Analytics ---
class AnalyticsSummary(BaseModel):
    total_tasks: int
    todo_count: int
    in_progress_count: int
    in_review_count: int
    done_count: int
    completion_rate: float
    total_reports: int
    reviewed_reports: int
    needs_revision_reports: int