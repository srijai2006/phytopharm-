from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database import get_db
from app.db.models import Profile
from app.core.security import get_current_user

router = APIRouter()

class ProfileUpdateRequest(BaseModel):
    username: Optional[str] = Field(default=None, min_length=2, max_length=100)
    contact: Optional[str] = Field(default=None, max_length=30)
    address: Optional[str] = Field(default=None, max_length=300)
    preferred_lang: Optional[str] = Field(default=None, pattern="^(en|ta|hi|te)$")
    email_alerts: Optional[bool] = None
    sms_alerts: Optional[bool] = None
    dark_mode: Optional[bool] = None

@router.get("")
def get_profile(current_user: Profile = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "contact": current_user.contact,
        "address": current_user.address,
        "preferred_lang": current_user.preferred_lang,
        "email_alerts": current_user.email_alerts,
        "sms_alerts": current_user.sms_alerts,
        "dark_mode": current_user.dark_mode,
        "role": current_user.role,
    }

@router.put("")
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.username is not None:
        current_user.username = payload.username.strip()
    if payload.contact is not None:
        current_user.contact = payload.contact.strip()
    if payload.address is not None:
        current_user.address = payload.address.strip()
    if payload.preferred_lang is not None:
        current_user.preferred_lang = payload.preferred_lang
    if payload.email_alerts is not None:
        current_user.email_alerts = payload.email_alerts
    if payload.sms_alerts is not None:
        current_user.sms_alerts = payload.sms_alerts
    if payload.dark_mode is not None:
        current_user.dark_mode = payload.dark_mode

    db.commit()
    db.refresh(current_user)
    return {
        "status": "updated",
        "profile": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "contact": current_user.contact,
            "address": current_user.address,
            "preferred_lang": current_user.preferred_lang,
            "email_alerts": current_user.email_alerts,
            "sms_alerts": current_user.sms_alerts,
            "dark_mode": current_user.dark_mode,
        },
    }
