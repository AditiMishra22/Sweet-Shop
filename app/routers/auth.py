from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.auth import UserCreate, LoginSchema, TokenResponse
from app.services import auth_service

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    """
    Register a new user.

    - Email must be unique
    - Password is hashed before saving
    - Returns JWT access token
    """
    try:
        return auth_service.register_user(db, user)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    data: LoginSchema,
    db: Session = Depends(get_db)
):
    """
    Authenticate user credentials.

    - Validates email & password
    - Returns JWT access token
    """
    try:
        return auth_service.login_user(db, data)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )
