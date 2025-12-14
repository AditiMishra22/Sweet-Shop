from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, sweets

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Sweet Shop Management System")

# ---------------------------------------
# CORS Configuration
# ---------------------------------------
origins = [
    "http://localhost:5173",   # Next.js dev
    "http://127.0.0.1:5173",
    # Add deployed frontend URL later
    # "https://your-frontend.vercel.app"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------
# Routers
# ---------------------------------------
app.include_router(auth.router)
app.include_router(sweets.router)


@app.get("/")
def root():
    return {"message": "Sweet Shop API is running 🍬"}
