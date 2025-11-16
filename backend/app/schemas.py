from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, validator

from .models import SubscriptionStatus


class RemainingTime(BaseModel):
    is_expired: bool
    days: int
    hours: int


class SubscriberBase(BaseModel):
    full_name: Optional[str] = None
    phone_number: str
    display_email: Optional[str] = None
    notes: Optional[str] = None


class SubscriberCreate(SubscriberBase):
    phone_number: str = Field(..., min_length=4, max_length=20)


class SubscriberUpdate(SubscriberBase):
    pass


class SubscriberRead(SubscriberBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True


class SubscriptionBase(BaseModel):
    subscriber_id: int
    start_date: datetime
    end_date: datetime

    @validator("end_date")
    def validate_range(cls, v, values):
        start = values.get("start_date")
        if start and v <= start:
            raise ValueError("end_date must be after start_date")
        return v


class SubscriptionCreate(SubscriptionBase):
    pass


class SubscriptionUpdate(BaseModel):
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[SubscriptionStatus] = None

    @validator("end_date")
    def validate_end(cls, v, values):
        start = values.get("start_date")
        if start and v and v <= start:
            raise ValueError("end_date must be after start_date")
        return v


class SubscriptionRead(BaseModel):
    id: int
    subscriber: SubscriberRead
    start_date: datetime
    end_date: datetime
    status: SubscriptionStatus
    remaining: RemainingTime

    class Config:
        orm_mode = True


class ReminderRead(BaseModel):
    id: int
    reminder_type: str
    remind_at: datetime
    is_read: bool
    subscription: SubscriptionRead

    class Config:
        orm_mode = True


class ReminderUpdate(BaseModel):
    is_read: bool


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    username: Optional[str] = None


class AdminCreate(BaseModel):
    username: str
    password: str = Field(min_length=8)


class AdminRead(BaseModel):
    id: int
    username: str
    created_at: datetime

    class Config:
        orm_mode = True
