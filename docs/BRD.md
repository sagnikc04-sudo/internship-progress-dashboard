# Business Requirements Document (BRD)
**Project Name:** Remote Internship Progress Dashboard  
**Target Release Date:** December 25, 2026  
**Version:** 1.0  

---

## 1. Executive Summary
The **Remote Internship Progress Dashboard** is a web application designed to streamline task tracking, weekly progress reporting, and mentor-intern feedback cycles in remote internship programs. It replaces scattered spreadsheets and chat updates with a centralized Kanban task board, Markdown-based weekly standup reports, structured mentor reviews, and real-time completion analytics.

---

## 2. Business Objectives
* **Visibility:** Provide mentors with real-time visibility into intern task execution, blockers, and weekly deliverables.
* **Accountability:** Standardize weekly intern reporting through structured Markdown submissions.
* **Actionable Feedback:** Enable mentors to review reports, update review statuses, and leave timestamped feedback directly on submissions.
* **Measurable Progress:** Track task completion rates, overdue items, and weekly reporting consistency via a summary analytics view.

---

## 3. Target Users & Roles (RBAC)

| Role | Description | Core Permissions |
| :--- | :--- | :--- |
| **Intern** | Remote student/trainee executing assigned or self-created internship tasks. | Register/login; manage own Kanban tasks (create, update status/details, delete); submit weekly Markdown reports; view mentor feedback and personal analytics. |
| **Mentor** | Supervising engineer or coordinator overseeing one or more interns. | Login; view all interns' tasks and reports (with intern filter); update report review status (`submitted`, `reviewed`, `needs_changes`); post review feedback; view aggregate analytics. |

---

## 4. Functional Requirements

### 4.1 Authentication & Session Management
* **FR-1.1:** Users can register (`POST /auth/register`) with name, email, password, and role (`intern` or `mentor`).
* **FR-1.2:** Users authenticate (`POST /auth/login`) using email and password to receive a signed JWT bearer token.
* **FR-1.3:** Protected endpoints validate JWT tokens and enforce role-based access control (`get_current_user`, `require_mentor`).

### 4.2 Kanban Task Management
* **FR-2.1:** Tasks are organized into four workflow stages: `todo`, `in_progress`, `review`, and `done`.
* **FR-2.2:** Interns can create tasks with a title, description, priority (`low`, `medium`, `high`), status, and optional due date.
* **FR-2.3:** Users can transition tasks across Kanban columns (`PATCH /tasks/{task_id}`) and delete obsolete tasks (`DELETE /tasks/{task_id}`).
* **FR-2.4:** Mentors can inspect tasks across all interns or filter by specific `intern_id`.

### 4.3 Weekly Markdown Progress Reports
* **FR-3.1:** Interns submit weekly reports (`POST /reports`) containing a `week_label` (e.g., `Week 1 - Dec 2026`) and `markdown_content` covering completed work, next week's plan, and blockers.
* **FR-3.2:** Frontend provides a split or toggleable Markdown editor with live rendered preview before submission.
* **FR-3.3:** Newly submitted reports default to `submitted` status.

### 4.4 Mentor Review & Feedback Loop
* **FR-4.1:** Mentors can post structured feedback comments (`POST /reports/{report_id}/feedback`) attached to any weekly report.
* **FR-4.2:** Submitting feedback automatically transitions a `submitted` report to `reviewed` (or sets an explicit status such as `needs_changes`).
* **FR-4.3:** Mentors can independently update report status (`PATCH /reports/{report_id}/status`).

### 4.5 Progress Analytics Dashboard
* **FR-5.1:** System exposes `GET /analytics/summary` returning total tasks, breakdown by status (`todo`, `in_progress`, `review`, `done`), completion percentage, and total weekly reports submitted.
* **FR-5.2:** Interns see metrics scoped to their own work; mentors see program-wide metrics (or filtered by intern).

---

## 5. Non-Functional Requirements
* **Architecture:** Decoupled REST API backend (FastAPI + SQLAlchemy + SQLite) and single-page React frontend (Vite).
* **Security:** Passwords hashed via `bcrypt`; stateless authentication via JWT; CORS restricted to authorized frontend origins.
* **Performance:** Local API response times under 150ms for standard CRUD and analytics queries.
* **Usability:** Responsive desktop-first dashboard layout with clear visual status badges for task priority and report review states.

---

## 6. Technical Architecture Summary
* **Backend:** Python 3, FastAPI, SQLAlchemy ORM, Pydantic v2, SQLite (`internship_dashboard.db`), running on port `8001`.
* **Frontend:** React (Vite), Lucide Icons, `marked` for safe Markdown rendering, running on port `5173`.
* **Database Entities:** `User`, `Task`, `WeeklyReport`, `ReportFeedback`.

---

## 7. Out of Scope (v1.0)
* Real-time WebSocket notifications or email alerts.
* File/attachment uploads on tasks or reports (links via Markdown are supported).
* Multi-organization tenancy or OAuth social login.

---

## 8. Acceptance Criteria (Release Checklist)
1. Both `intern` and `mentor` demo accounts can log in and access role-appropriate views.
2. Creating, moving, editing, and deleting tasks on the Kanban board persists in SQLite across page reloads.
3. Submitting a Markdown report renders formatted headings, lists, and code blocks accurately.
4. Mentor feedback immediately updates the report's feedback thread and status badge.
5. Analytics summary cards dynamically reflect task status changes.