from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import schemas
from ..auth import get_current_admin
from ..database import get_db
from ..models import Reminder, Subscription
from ..services import calculate_remaining_time

router = APIRouter(prefix="/reminders", tags=["reminders"], dependencies=[Depends(get_current_admin)])


@router.get("", response_model=list[schemas.ReminderRead])
def list_reminders(db: Session = Depends(get_db), unread_only: bool = Query(False, alias="unread")):
    query = db.query(Reminder).join(Reminder.subscription).order_by(Reminder.remind_at.desc())
    if unread_only:
        query = query.filter(Reminder.is_read.is_(False))
    reminders = query.all()
    return [_serialize_reminder(rem) for rem in reminders]


@router.patch("/{reminder_id}", response_model=schemas.ReminderRead)
def mark_reminder(reminder_id: int, payload: schemas.ReminderUpdate, db: Session = Depends(get_db)):
    reminder = db.get(Reminder, reminder_id)
    if not reminder:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reminder not found")
    reminder.is_read = payload.is_read
    db.commit()
    db.refresh(reminder)
    return _serialize_reminder(reminder)


def _serialize_reminder(reminder: Reminder) -> schemas.ReminderRead:
    subscription = reminder.subscription
    return schemas.ReminderRead(
        id=reminder.id,
        reminder_type=reminder.reminder_type,
        remind_at=reminder.remind_at,
        is_read=reminder.is_read,
        subscription=schemas.SubscriptionRead(
            id=subscription.id,
            subscriber=schemas.SubscriberRead(
                id=subscription.subscriber.id,
                full_name=subscription.subscriber.full_name,
                phone_number=subscription.subscriber.phone_number,
                display_email=subscription.subscriber.display_email,
                notes=subscription.subscriber.notes,
                created_at=subscription.subscriber.created_at,
                updated_at=subscription.subscriber.updated_at,
            ),
            start_date=subscription.start_date,
            end_date=subscription.end_date,
            status=subscription.status,
            remaining=calculate_remaining_time(subscription.end_date),
        ),
    )
