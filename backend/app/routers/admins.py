from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import schemas
from ..auth import get_optional_admin, get_password_hash
from ..database import get_db
from ..models import Admin

router = APIRouter(prefix="/admins", tags=["admins"])


@router.post("/register", response_model=schemas.AdminRead)
def register_admin(payload: schemas.AdminCreate, db: Session = Depends(get_db), current_admin: Admin | None = Depends(get_optional_admin)):
    existing_count = db.query(Admin).count()
    if existing_count > 0 and current_admin is None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only authenticated admins can create more admins")

    if db.query(Admin).filter(Admin.username == payload.username).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already exists")

    admin = Admin(username=payload.username, password_hash=get_password_hash(payload.password))
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin
