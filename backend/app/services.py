from __future__ import annotations

from datetime import datetime
from math import ceil

from sqlalchemy.orm import Session

from .config import get_settings
from .models import Reminder, Subscription, SubscriptionStatus

settings = get_settings()


SECONDS_IN_DAY = 60 * 60 * 24


def calculate_remaining_time(end_date: datetime) -> dict[str, int | bool]:
    """Return remaining days and hours until the provided end date."""

    now = datetime.utcnow()
    diff_seconds = int((end_date - now).total_seconds())
    if diff_seconds <= 0:
        return {"is_expired": True, "days": 0, "hours": 0}

    days, remainder = divmod(diff_seconds, SECONDS_IN_DAY)
    hours = remainder // 3600
    return {"is_expired": False, "days": days, "hours": hours}


class ReminderService:
    def __init__(self, session_factory):
        self._session_factory = session_factory

    def run(self) -> None:
        session: Session = self._session_factory()
        try:
            now = datetime.utcnow()
            active_subs = session.query(Subscription).filter(Subscription.status == SubscriptionStatus.ACTIVE).all()
            for sub in active_subs:
                diff_seconds = (sub.end_date - now).total_seconds()
                if diff_seconds <= 0:
                    sub.status = SubscriptionStatus.EXPIRED
                    continue
                remaining_days = ceil(diff_seconds / SECONDS_IN_DAY)
                for threshold in settings.reminder_thresholds:
                    if remaining_days == threshold:
                        reminder_type = f"BEFORE_{threshold}_DAYS"
                        exists = (
                            session.query(Reminder)
                            .filter(Reminder.subscription_id == sub.id, Reminder.reminder_type == reminder_type)
                            .first()
                        )
                        if not exists:
                            reminder = Reminder(subscription_id=sub.id, reminder_type=reminder_type, remind_at=now)
                            session.add(reminder)
            session.commit()
        finally:
            session.close()
