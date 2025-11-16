from __future__ import annotations

from contextlib import asynccontextmanager

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI

from .config import get_settings
from .database import Base, engine, SessionLocal
from .routers import admins, auth, reminders, subscribers, subscriptions
from .services import ReminderService

Base.metadata.create_all(bind=engine)
settings = get_settings()
reminder_service = ReminderService(SessionLocal)
scheduler = AsyncIOScheduler()


@asynccontextmanager
def lifespan(app: FastAPI):
    scheduler.add_job(reminder_service.run, "interval", minutes=settings.reminder_interval_minutes)
    scheduler.start()
    try:
        yield
    finally:
        scheduler.shutdown()


app = FastAPI(title="Subscription Manager", lifespan=lifespan)
app.include_router(auth.router)
app.include_router(admins.router)
app.include_router(subscribers.router)
app.include_router(subscriptions.router)
app.include_router(reminders.router)


@app.get("/health")
def health_check():
    return {"status": "ok"}
