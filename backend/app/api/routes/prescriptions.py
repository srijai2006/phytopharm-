import random
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from typing import List, Optional

from app.db.database import get_db
from app.db.models import Prescription, Profile
from app.core.security import get_current_user

router = APIRouter()

class MedicineItem(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    siddhaAlternative: str = Field(..., min_length=1, max_length=150)
    frequency: str = Field(default="1x Daily", max_length=100)

class PrescriptionCreate(BaseModel):
    doctor_name: str = Field(default="Dr. A. Rajkumar, BSMS", max_length=150)
    condition_name: str = Field(..., min_length=2, max_length=200)
    source_label: str = Field(default="Manual Entry", max_length=200)
    status: str = Field(default="Active", pattern="^(Active|Completed|Archived)$")
    medicines: List[MedicineItem] = Field(..., min_length=1, max_length=25)

class PrescriptionUpdate(BaseModel):
    condition_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    status: Optional[str] = Field(default=None, pattern="^(Active|Completed|Archived)$")
    doctor_name: Optional[str] = Field(default=None, max_length=150)

def _serialize_rx(rx: Prescription) -> dict:
    return {
        "id": rx.id,
        "rx_code": rx.rx_code,
        "doctor_name": rx.doctor_name,
        "condition_name": rx.condition_name,
        "source_label": rx.source_label,
        "status": rx.status,
        "medicines": rx.medicines or [],
        "created_at": rx.created_at.isoformat() if rx.created_at else None,
    }

@router.get("")
def list_prescriptions(
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Prescription)
        .filter(Prescription.user_id == current_user.id)
        .order_by(Prescription.created_at.desc())
        .all()
    )
    return {"items": [_serialize_rx(r) for r in rows]}

@router.post("", status_code=status.HTTP_201_CREATED)
def create_prescription(
    payload: PrescriptionCreate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rx = Prescription(
        rx_code=f"RX-{random.randint(10000, 99999)}",
        user_id=current_user.id,
        auth_user_id=current_user.auth_user_id,
        doctor_name=payload.doctor_name.strip(),
        condition_name=payload.condition_name.strip(),
        source_label=payload.source_label.strip(),
        status=payload.status,
        medicines=[m.model_dump() for m in payload.medicines],
    )
    db.add(rx)
    db.commit()
    db.refresh(rx)
    return _serialize_rx(rx)

@router.get("/{rx_id}")
def get_prescription(
    rx_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rx = db.query(Prescription).filter(Prescription.id == rx_id).first()
    if not rx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prescription not found")
    if rx.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    return _serialize_rx(rx)

@router.put("/{rx_id}")
def update_prescription(
    rx_id: str,
    payload: PrescriptionUpdate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rx = db.query(Prescription).filter(Prescription.id == rx_id).first()
    if not rx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prescription not found")
    if rx.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    if payload.condition_name is not None:
        rx.condition_name = payload.condition_name.strip()
    if payload.status is not None:
        rx.status = payload.status
    if payload.doctor_name is not None:
        rx.doctor_name = payload.doctor_name.strip()

    db.commit()
    db.refresh(rx)
    return _serialize_rx(rx)

@router.delete("/{rx_id}")
def delete_prescription(
    rx_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rx = db.query(Prescription).filter(Prescription.id == rx_id).first()
    if not rx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prescription not found")
    if rx.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    db.delete(rx)
    db.commit()
    return {"status": "deleted", "id": rx_id}
