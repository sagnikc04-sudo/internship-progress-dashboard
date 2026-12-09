from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(180), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="intern")  # "intern" | "mentor"
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    tasks = relationship("Task", back_populates="intern", cascade="all, delete-orphan")
    reports = relationship("WeeklyReport", back_populates="intern", cascade="all, delete-orphan")
    feedbacks = relationship("ReportFeedback", back_populates="mentor")


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    intern_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="", nullable=False)
    status = Column(String(30), nullable=False, default="todo")  # "todo" | "in_progress" | "in_review" | "done"
    priority = Column(String(20), nullable=False, default="medium")  # "low" | "medium" | "high"
    due_date = Column(String(30), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    intern = relationship("User", back_populates="tasks")


class WeeklyReport(Base):
    __tablename__ = "weekly_reports"

    id = Column(Integer, primary_key=True, index=True)
    intern_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    week_label = Column(String(50), nullable=False)
    markdown_content = Column(Text, nullable=False)
    status = Column(String(30), nullable=False, default="submitted")  # "submitted" | "reviewed" | "needs_revision"
    submitted_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    intern = relationship("User", back_populates="reports")
    feedbacks = relationship("ReportFeedback", back_populates="report", cascade="all, delete-orphan")


class ReportFeedback(Base):
    __tablename__ = "report_feedback"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("weekly_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    mentor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    comment = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    report = relationship("WeeklyReport", back_populates="feedbacks")
    mentor = relationship("User", back_populates="feedbacks")