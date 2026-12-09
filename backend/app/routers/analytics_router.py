from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import Task, User, WeeklyReport
from app.schemas import AnalyticsSummary

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
def get_analytics_summary(
    intern_id: Optional[int] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task_query = db.query(Task)
    report_query = db.query(WeeklyReport)

    if current_user.role == "intern":
        task_query = task_query.filter(Task.intern_id == current_user.id)
        report_query = report_query.filter(WeeklyReport.intern_id == current_user.id)
    elif intern_id is not None:
        task_query = task_query.filter(Task.intern_id == intern_id)
        report_query = report_query.filter(WeeklyReport.intern_id == intern_id)

    tasks = task_query.all()
    reports = report_query.all()

    total_tasks = len(tasks)
    todo_count = sum(1 for t in tasks if t.status == "todo")
    in_progress_count = sum(1 for t in tasks if t.status == "in_progress")
    in_review_count = sum(1 for t in tasks if t.status == "in_review")
    done_count = sum(1 for t in tasks if t.status == "done")
    completion_rate = round((done_count / total_tasks) * 100, 1) if total_tasks > 0 else 0.0

    total_reports = len(reports)
    reviewed_reports = sum(1 for r in reports if r.status == "reviewed")
    needs_revision_reports = sum(1 for r in reports if r.status == "needs_revision")

    return AnalyticsSummary(
        total_tasks=total_tasks,
        todo_count=todo_count,
        in_progress_count=in_progress_count,
        in_review_count=in_review_count,
        done_count=done_count,
        completion_rate=completion_rate,
        total_reports=total_reports,
        reviewed_reports=reviewed_reports,
        needs_revision_reports=needs_revision_reports,
    )