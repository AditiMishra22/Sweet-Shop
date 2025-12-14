from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.schemas.sweets import (
    SweetCreate,
    SweetUpdate,
    SweetResponse
)
from app.services import sweet_service
from app.core.dependencies import get_current_user
from app.models import User

router = APIRouter(
    prefix="/api/sweets",
    tags=["Sweets"]
)


# -------------------------------
# Create Sweet (Any authenticated user)
# -------------------------------
@router.post(
    "/",
    response_model=SweetResponse,
    status_code=status.HTTP_201_CREATED
)
def add_sweet(
    sweet: SweetCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return sweet_service.create_sweet(db, sweet)


# -------------------------------
# Get All Sweets
# -------------------------------
@router.get(
    "/",
    response_model=List[SweetResponse]
)
def get_all_sweets(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return sweet_service.get_all_sweets(db)


# -------------------------------
# Search Sweets
# -------------------------------
@router.get(
    "/search",
    response_model=List[SweetResponse]
)
def search_sweets(
    name: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return sweet_service.search_sweets(
        db,
        name=name,
        category=category,
        min_price=min_price,
        max_price=max_price
    )


# -------------------------------
# Update Sweet
# -------------------------------
@router.put(
    "/{id}",
    response_model=SweetResponse
)
def update_sweet(
    id: int,
    sweet: SweetUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return sweet_service.update_sweet(db, id, sweet)


# -------------------------------
# Delete Sweet (Admin Only)
# -------------------------------
@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_sweet(
    id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )

    sweet_service.delete_sweet(db, id)
    return None


# -------------------------------
# Purchase Sweet
# -------------------------------
@router.post(
    "/{id}/purchase",
    response_model=SweetResponse
)
def purchase_sweet(
    id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return sweet_service.purchase(db, id)


# -------------------------------
# Restock Sweet (Admin Only)
# -------------------------------
@router.post(
    "/{id}/restock",
    response_model=SweetResponse
)
def restock_sweet(
    id: int,
    quantity: int = Query(..., gt=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )

    return sweet_service.restock(db, id, quantity)
