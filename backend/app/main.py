from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app import models  # noqa: F401
from app.database import Base, SessionLocal, engine
import app.routers.analytics_router as analytics_router
import app.routers.auth_router as auth_router
import app.routers.reports_router as reports_router
import app.routers.tasks_router as tasks_router
from app.seed import seed_database

Base.metadata.create_all(bind=engine)

with SessionLocal() as db:
    seed_database(db)

app = FastAPI(title="Remote Internship Progress Dashboard API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173","http://localhost:5174",
        "http://127.0.0.1:5174",],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(tasks_router.router)
app.include_router(reports_router.router)
app.include_router(analytics_router.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "internship-progress-dashboard"}