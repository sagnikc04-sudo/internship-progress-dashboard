from sqlalchemy.orm import Session
from app.auth import hash_password
from app.database import SessionLocal
from app.models import ReportFeedback, Task, User, WeeklyReport


def seed_database(db: Session) -> None:
    if db.query(User).first():
        return

    mentor = User(
        name="Dr. Rajesh Verma",
        email="mentor@mponline.demo",
        password_hash=hash_password("Mentor@123"),
        role="mentor",
    )
    intern1 = User(
        name="Aarav Sharma",
        email="aarav@mponline.demo",
        password_hash=hash_password("Intern@123"),
        role="intern",
    )
    intern2 = User(
        name="Neha Patel",
        email="neha@mponline.demo",
        password_hash=hash_password("Intern@123"),
        role="intern",
    )
    db.add_all([mentor, intern1, intern2])
    db.flush()

    tasks = [
        Task(
            intern_id=intern1.id,
            title="Design SQLite schema & ER diagram",
            description="Define users, tasks, weekly_reports, and report_feedback tables.",
            status="done",
            priority="high",
            due_date="2026-12-12",
        ),
        Task(
            intern_id=intern1.id,
            title="Build FastAPI CRUD & JWT endpoints",
            description="Implement auth, task board endpoints, and weekly report APIs.",
            status="in_progress",
            priority="high",
            due_date="2026-12-16",
        ),
        Task(
            intern_id=intern1.id,
            title="Create React Kanban & Markdown editor",
            description="Add column transitions, Markdown preview, and mentor feedback view.",
            status="todo",
            priority="medium",
            due_date="2026-12-20",
        ),
        Task(
            intern_id=intern2.id,
            title="Set up analytics summary cards",
            description="Display task completion percentage and weekly submission counts.",
            status="in_review",
            priority="medium",
            due_date="2026-12-18",
        ),
    ]
    db.add_all(tasks)
    db.flush()

    report1 = WeeklyReport(
        intern_id=intern1.id,
        week_label="Week 1 (Dec 9 - Dec 15)",
        markdown_content="### Completed\n- Initialized GitHub repo and BRD\n- Configured FastAPI + SQLite\n\n### Blockers\n- None",
        status="reviewed",
    )
    report2 = WeeklyReport(
        intern_id=intern2.id,
        week_label="Week 1 (Dec 9 - Dec 15)",
        markdown_content="### Completed\n- Drafted API wireframes and dashboard layout\n\n### Next Steps\n- Connect charts to `/analytics/summary`",
        status="submitted",
    )
    db.add_all([report1, report2])
    db.flush()

    db.add(
        ReportFeedback(
            report_id=report1.id,
            mentor_id=mentor.id,
            comment="Solid progress on setup and schema. Move on to auth and CRUD routes next.",
        )
    )
    db.commit()


if __name__ == "__main__":
    session = SessionLocal()
    try:
        seed_database(session)
        print("Database seeded successfully.")
    finally:
        session.close()