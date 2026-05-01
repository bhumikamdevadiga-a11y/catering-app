from dotenv import load_dotenv
from pathlib import Path
import os
import uuid
import math
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

# -------------------- Load ENV --------------------
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# -------------------- Config --------------------
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30

MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME")
JWT_SECRET = os.getenv("JWT_SECRET")

if not MONGO_URL or not DB_NAME or not JWT_SECRET:
    raise Exception("❌ Missing ENV variables")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("catercrew")

# -------------------- Swagger Auth --------------------
security = HTTPBearer()

# -------------------- Models --------------------
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str
    phone: str
    role: str
    company_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    phone: str
    role: str
    company_name: Optional[str] = None
    created_at: datetime


class AuthResponse(BaseModel):
    token: str
    user: UserOut


class JobCreateRequest(BaseModel):
    title: str
    description: str
    event_date: str
    location_name: str
    latitude: float
    longitude: float
    workers_needed: int = Field(ge=1)
    pay_per_worker: float = Field(ge=0)


# -------------------- Helpers --------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


# ✅ FIXED AUTH FUNCTION (Swagger compatible)
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(401, "User not found")
        return user
    except:
        raise HTTPException(401, "Invalid token")


def haversine_km(lat1, lon1, lat2, lon2):
    R = 6371
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = (
        math.sin(dphi / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlambda / 2) ** 2
    )
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# -------------------- App --------------------
app = FastAPI(
    title="CaterCrew API",
    swagger_ui_parameters={"persistAuthorization": True}
)

api = APIRouter(prefix="/api")


@api.get("/")
def root():
    return {"message": "CaterCrew API is running 🚀"}


# -------------------- AUTH --------------------
@api.post("/auth/register", response_model=AuthResponse)
async def register(body: RegisterRequest):
    if body.role not in ["manager", "worker"]:
        raise HTTPException(400, "Invalid role")

    existing = await db.users.find_one({"email": body.email})
    if existing:
        raise HTTPException(400, "Email exists")

    user = {
        "id": str(uuid.uuid4()),
        "email": body.email,
        "password_hash": hash_password(body.password),
        "name": body.name,
        "phone": body.phone,
        "role": body.role,
        "company_name": body.company_name,
        "created_at": datetime.now(timezone.utc),
    }

    await db.users.insert_one(user)

    token = create_access_token(user["id"], user["email"])

    return {"token": token, "user": user}


@api.post("/auth/login", response_model=AuthResponse)
async def login(body: LoginRequest):
    user = await db.users.find_one({"email": body.email})

    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")

    token = create_access_token(user["id"], user["email"])

    return {"token": token, "user": user}


# -------------------- JOBS --------------------
@api.post("/jobs")
async def create_job(body: JobCreateRequest, current=Depends(get_current_user)):
    if current["role"] != "manager":
        raise HTTPException(403, "Only managers")

    job = body.dict()
    job.update({
        "id": str(uuid.uuid4()),
        "manager_id": current["id"],
        "created_at": datetime.now(timezone.utc),
    })

    await db.jobs.insert_one(job)
    return job


# -------------------- Final --------------------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=10000)

    