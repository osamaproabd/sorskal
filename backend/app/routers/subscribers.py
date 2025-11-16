from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import schemas
from ..auth import get_current_admin
from ..database import get_db
from ..models import Subscriber

router = APIRouter(prefix="/subscribers", tags=["subscribers"], dependencies=[Depends(get_current_admin)])


@router.post("", response_model=schemas.SubscriberRead, status_code=status.HTTP_201_CREATED)
def create_subscriber(payload: schemas.SubscriberCreate, db: Session = Depends(get_db)):
    subscriber = Subscriber(**payload.dict())
    db.add(subscriber)
    db.commit()
    db.refresh(subscriber)
    return subscriber


@router.get("", response_model=list[schemas.SubscriberRead])
def list_subscribers(db: Session = Depends(get_db)):
    return db.query(Subscriber).order_by(Subscriber.created_at.desc()).all()


@router.get("/{subscriber_id}", response_model=schemas.SubscriberRead)
def get_subscriber(subscriber_id: int, db: Session = Depends(get_db)):
    subscriber = db.get(Subscriber, subscriber_id)
    if not subscriber:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscriber not found")
    return subscriber


@router.put("/{subscriber_id}", response_model=schemas.SubscriberRead)
def update_subscriber(subscriber_id: int, payload: schemas.SubscriberUpdate, db: Session = Depends(get_db)):
    subscriber = db.get(Subscriber, subscriber_id)
    if not subscriber:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscriber not found")
    for key, value in payload.dict(exclude_unset=True).items():
        setattr(subscriber, key, value)
    db.commit()
    db.refresh(subscriber)
    return subscriber


@router.delete("/{subscriber_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subscriber(subscriber_id: int, db: Session = Depends(get_db)):
    subscriber = db.get(Subscriber, subscriber_id)
    if not subscriber:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscriber not found")
    db.delete(subscriber)
    db.commit()
    return None
