from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from .. import schemas
from ..auth import get_current_admin
from ..database import get_db
from ..models import Subscriber, Subscription, SubscriptionStatus
from ..services import calculate_remaining_time

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"], dependencies=[Depends(get_current_admin)])


@router.post("", response_model=schemas.SubscriptionRead, status_code=status.HTTP_201_CREATED)
def create_subscription(payload: schemas.SubscriptionCreate, db: Session = Depends(get_db)):
    subscriber = db.get(Subscriber, payload.subscriber_id)
    if not subscriber:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscriber not found")
    subscription = Subscription(
        subscriber_id=payload.subscriber_id,
        start_date=payload.start_date,
        end_date=payload.end_date,
    )
    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    return _serialize_subscription(subscription)


@router.get("", response_model=list[schemas.SubscriptionRead])
def list_subscriptions(
    db: Session = Depends(get_db),
    status_filter: SubscriptionStatus | None = Query(None, alias="status"),
):
    query = db.query(Subscription).join(Subscriber).order_by(Subscription.end_date.asc())
    if status_filter:
        query = query.filter(Subscription.status == status_filter)
    subscriptions = query.all()
    return [_serialize_subscription(sub) for sub in subscriptions]


@router.get("/{subscription_id}", response_model=schemas.SubscriptionRead)
def get_subscription(subscription_id: int, db: Session = Depends(get_db)):
    subscription = db.get(Subscription, subscription_id)
    if not subscription:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")
    return _serialize_subscription(subscription)


@router.put("/{subscription_id}", response_model=schemas.SubscriptionRead)
def update_subscription(subscription_id: int, payload: schemas.SubscriptionUpdate, db: Session = Depends(get_db)):
    subscription = db.get(Subscription, subscription_id)
    if not subscription:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")
    data = payload.dict(exclude_unset=True)
    for key, value in data.items():
        setattr(subscription, key, value)
    db.commit()
    db.refresh(subscription)
    return _serialize_subscription(subscription)


@router.post("/{subscription_id}/cancel", response_model=schemas.SubscriptionRead)
def cancel_subscription(subscription_id: int, db: Session = Depends(get_db)):
    subscription = db.get(Subscription, subscription_id)
    if not subscription:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")
    subscription.status = SubscriptionStatus.CANCELLED
    subscription.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(subscription)
    return _serialize_subscription(subscription)


def _serialize_subscription(subscription: Subscription) -> schemas.SubscriptionRead:
    subscriber = subscription.subscriber
    remaining = calculate_remaining_time(subscription.end_date)
    return schemas.SubscriptionRead(
        id=subscription.id,
        subscriber=schemas.SubscriberRead(
            id=subscriber.id,
            full_name=subscriber.full_name,
            phone_number=subscriber.phone_number,
            display_email=subscriber.display_email,
            notes=subscriber.notes,
            created_at=subscriber.created_at,
            updated_at=subscriber.updated_at,
        ),
        start_date=subscription.start_date,
        end_date=subscription.end_date,
        status=subscription.status,
        remaining=remaining,
    )
