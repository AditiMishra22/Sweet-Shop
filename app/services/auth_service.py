from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models import User
from app.schemas.auth import UserCreate, LoginSchema
from app.core.security import hash_password, verify_password, create_access_token

def register_user(db: Session, user: UserCreate):
    if db.query(User).filter(User.email == user.email).first():
        raise ValueError("User already exists")

    new_user = User(
        email=user.email,
        password=hash_password(user.password),
        is_admin=False  # explicit is good
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({"sub": str(new_user.id)})

    return {
        "access_token": token,
        "token_type": "bearer",
        "is_admin": new_user.is_admin
    }

def login_user(db: Session, data: LoginSchema):
    user = db.query(User).filter(User.email == data.email).first()

    if not user or not verify_password(data.password, user.password):
        raise ValueError("Invalid email or password")

    token = create_access_token({"sub": str(user.id)})

    return {
        "access_token": token,
        "token_type": "bearer",
        "is_admin": user.is_admin
    }
