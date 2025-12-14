from sqlalchemy import Column, Integer, String, Boolean, Numeric
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    is_admin = Column(Boolean, default=False, nullable=False)

    def __repr__(self):
        return f"<User id={self.id} email={self.email} admin={self.is_admin}>"


class Sweet(Base):
    __tablename__ = "sweets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    category = Column(String, index=True, nullable=False)
    price = Column(Numeric(10, 2), nullable=False)
    quantity = Column(Integer, nullable=False)

    def __repr__(self):
        return (
            f"<Sweet id={self.id} name={self.name} "
            f"price={self.price} qty={self.quantity}>"
        )
