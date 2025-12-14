from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from sqlalchemy import and_

from app.models import Sweet
from app.schemas.sweets import SweetCreate, SweetUpdate


def create_sweet(db: Session, sweet: SweetCreate):
    new_sweet = Sweet(**sweet.dict())
    db.add(new_sweet)
    db.commit()
    db.refresh(new_sweet)
    return new_sweet


def get_all_sweets(db: Session):
    return db.query(Sweet).all()


def search_sweets(
    db: Session,
    name=None,
    category=None,
    min_price=None,
    max_price=None
):
    query = db.query(Sweet)

    if name:
        query = query.filter(Sweet.name.ilike(f"%{name}%"))
    if category:
        query = query.filter(Sweet.category.ilike(f"%{category}%"))
    if min_price is not None:
        query = query.filter(Sweet.price >= min_price)
    if max_price is not None:
        query = query.filter(Sweet.price <= max_price)

    return query.all()


def update_sweet(db: Session, sweet_id: int, sweet_data: SweetUpdate):
    sweet = db.query(Sweet).filter(Sweet.id == sweet_id).first()
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")

    for field, value in sweet_data.dict(exclude_unset=True).items():
        setattr(sweet, field, value)

    db.commit()
    db.refresh(sweet)
    return sweet


def delete_sweet(db: Session, sweet_id: int):
    sweet = db.query(Sweet).filter(Sweet.id == sweet_id).first()
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")

    db.delete(sweet)
    db.commit()


def purchase(db: Session, sweet_id: int):
    sweet = db.query(Sweet).filter(Sweet.id == sweet_id).first()
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")

    if sweet.quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Sweet out of stock"
        )

    sweet.quantity -= 1
    db.commit()
    db.refresh(sweet)
    return sweet


def restock(db: Session, sweet_id: int, quantity: int):
    sweet = db.query(Sweet).filter(Sweet.id == sweet_id).first()
    if not sweet:
        raise HTTPException(status_code=404, detail="Sweet not found")

    sweet.quantity += quantity
    db.commit()
    db.refresh(sweet)
    return sweet
