from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.auth import get_current_user, require_mentor
from app.database import get_db
from app.models import ReportFeedback, User, WeeklyReport
from app.schemas import FeedbackCreate, FeedbackOut, ReportCreate, ReportOut, ReportStatusUpdate

router = APIRouter(prefix="/reports", tags=["Weekly Reports"])


@router.get("", response_model=list[ReportOut])
def list_reports(
    intern_id: Optional[int] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(WeeklyReport).options(joinedload(WeeklyReport.feedbacks))
    if current_user.role == "intern":
        query = query.filter(WeeklyReport.intern_id == current_user.id)
    elif intern_id is not None:
        query = query.filter(WeeklyReport.intern_id == intern_id)

    return query.order_by(WeeklyReport.id.desc()).all()


@router.post("", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
def create_report(
    payload: ReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = WeeklyReport(
        intern_id=current_user.id,
        week_label=payload.week_label.strip(),
        markdown_content=payload.markdown_content,
        status="submitted",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.patch("/{report_id}/status", response_model=ReportOut)
def update_report_status(
    report_id: int,
    payload: ReportStatusUpdate,
    _mentor: User = Depends(require_mentor),
    db: Session = Depends(get_db),
):
    report = db.query(WeeklyReport).filter(WeeklyReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Weekly report not found")

    report.status = payload.status
    db.commit()
    db.refresh(report)
    return report


@router.post("/{report_id}/feedback", response_model=FeedbackOut, status_code=status.HTTP_201_CREATED)
def add_report_feedback(
    report_id: int,
    payload: FeedbackCreate,
    mentor: User = Depends(require_mentor),
    db: Session = Depends(get_db),
):
    report = db.query(WeeklyReport).filter(WeeklyReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Weekly report not found")

    feedback = ReportFeedback(
        report_id=report.id,
        mentor_id=mentor.id,
        comment=payload.comment.strip(),
    )
    if payload.status is not None:
        report.status = payload.status
    elif report.status == "submitted":
        report.status = "reviewed"

    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback