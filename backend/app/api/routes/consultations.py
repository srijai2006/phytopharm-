from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Consultation, Profile
from app.core.security import get_current_user

router = APIRouter()

class ConsultationCreate(BaseModel):
    specialist_name: str = Field(..., min_length=2, max_length=150)
    consultation_type: str = Field(..., pattern="^(Appointment|Chat|Video)$")
    scheduled_date: str = Field(..., min_length=4, max_length=60)
    notes: str = Field(default="", max_length=500)

def _serialize_consult(c: Consultation) -> dict:
    return {
        "id": c.id,
        "specialist_name": c.specialist_name,
        "consultation_type": c.consultation_type,
        "scheduled_date": c.scheduled_date,
        "notes": c.notes,
        "status": c.status,
        "created_at": c.created_at.isoformat() if c.created_at else None,
    }

@router.get("")
def list_consultations(
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Consultation)
        .filter(Consultation.user_id == current_user.id)
        .order_by(Consultation.created_at.desc())
        .all()
    )
    return {"items": [_serialize_consult(r) for r in rows]}

@router.post("", status_code=status.HTTP_201_CREATED)
def create_consultation(
    payload: ConsultationCreate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    c = Consultation(
        user_id=current_user.id,
        auth_user_id=current_user.auth_user_id,
        specialist_name=payload.specialist_name.strip(),
        consultation_type=payload.consultation_type,
        scheduled_date=payload.scheduled_date.strip(),
        notes=payload.notes.strip(),
        status="Scheduled",
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return _serialize_consult(c)

@router.delete("/{consult_id}")
def cancel_consultation(
    consult_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    c = db.query(Consultation).filter(Consultation.id == consult_id).first()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Consultation not found")
    if c.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    db.delete(c)
    db.commit()
    return {"status": "deleted", "id": consult_id}
