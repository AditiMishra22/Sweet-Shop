from pydantic import BaseModel
from typing import Optional
from decimal import Decimal

class SweetCreate(BaseModel):
    name: str
    category: str
    price: float
    quantity: int


class SweetUpdate(BaseModel):
    name: Optional[str]
    category: Optional[str]
    price: Optional[float]
    quantity: Optional[int]


class SweetResponse(BaseModel):
    id: int
    name: str
    category: str
    price: Decimal
    quantity: int

    class Config:
        from_attributes = True
