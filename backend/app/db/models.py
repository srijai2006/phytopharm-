import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.db.database import Base

def _uuid_str() -> str:
    return str(uuid.uuid4())

class Profile(Base):
    __tablename__ = "profiles"

    id = Column(String(36), primary_key=True, default=_uuid_str)
    auth_user_id = Column(String(36), unique=True, nullable=True, index=True)
    username = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    contact = Column(String(40), default="")
    address = Column(Text, default="")
    preferred_lang = Column(String(10), default="en")
    email_alerts = Column(Boolean, default=True)
    sms_alerts = Column(Boolean, default=True)
    dark_mode = Column(Boolean, default=False)
    role = Column(String(20), default="user", nullable=False)
    password_hash = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    prescriptions = relationship("Prescription", back_populates="owner", cascade="all, delete-orphan")
    consultations = relationship("Consultation", back_populates="owner", cascade="all, delete-orphan")


class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(String(36), primary_key=True, default=_uuid_str)
    rx_code = Column(String(40), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    auth_user_id = Column(String(36), nullable=True, index=True)
    doctor_name = Column(String(150), default="Dr. A. Rajkumar, BSMS")
    condition_name = Column(String(200), nullable=False)
    source_label = Column(String(200), default="Manual Entry")
    status = Column(String(30), default="Active")
    medicines = Column(JSON, nullable=False, default=list)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    owner = relationship("Profile", back_populates="prescriptions")


class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(String(36), primary_key=True, default=_uuid_str)
    user_id = Column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    auth_user_id = Column(String(36), nullable=True, index=True)
    specialist_name = Column(String(150), nullable=False)
    consultation_type = Column(String(40), nullable=False)
    scheduled_date = Column(String(60), nullable=False)
    notes = Column(Text, default="")
    status = Column(String(30), default="Scheduled")
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    owner = relationship("Profile", back_populates="consultations")


class RevokedToken(Base):
    __tablename__ = "revoked_tokens"

    jti = Column(String(64), primary_key=True)
    revoked_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
