"""
auth.py - user accounts and token-based authentication (Lecture 25).

    POST /api/auth/register  -> 201 + token   (400 bad input, 409 email already registered)
    POST /api/auth/login     -> 200 + token   (401 wrong email or password)
    GET  /api/auth/me        -> 200 user      (401 without a valid token)

Passwords are hashed with bcrypt (salted, never stored or logged in plain text).
After register/login the client gets a signed JWT and sends it back as
"Authorization: Bearer <token>". get_current_user() is the auth check that protects routes.
"""

import logging
import os
import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pymongo.errors import DuplicateKeyError

import database
from schemas import LoginIn, RegisterIn

log = logging.getLogger("lama.auth")

JWT_ALGORITHM = "HS256"
TOKEN_HOURS = int(os.environ.get("TOKEN_HOURS", "2"))
JWT_SECRET = os.environ.get("JWT_SECRET")
if not JWT_SECRET:
    # Development fallback: a random secret per run (everyone has to log in again after a restart)
    JWT_SECRET = secrets.token_urlsafe(48)
    log.warning("JWT_SECRET is not set; using a random secret for this run only")

router = APIRouter(prefix="/api/auth", tags=["auth"])
bearer = HTTPBearer(auto_error=False)

# A real hash to compare against when the email is unknown, so both cases take the same time
_DUMMY_HASH = bcrypt.hashpw(b"not-a-real-password", bcrypt.gensalt())


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))


def create_token(user: dict) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user["_id"]), "name": user["name"], "iat": now, "exp": now + timedelta(hours=TOKEN_HOURS)}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def public_user(user: dict) -> dict:
    """The fields of a user that are safe to send to the browser (never the password hash)."""
    return {"id": str(user["_id"]), "name": user["name"], "email": user["email"]}


def unauthorized(message: str) -> HTTPException:
    return HTTPException(status.HTTP_401_UNAUTHORIZED, detail=message, headers={"WWW-Authenticate": "Bearer"})


def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> dict:
    """Auth check: reads the Bearer token, verifies it and returns the user. Any problem -> 401."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise unauthorized("Please log in to continue")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = ObjectId(payload["sub"])
    except jwt.ExpiredSignatureError:
        raise unauthorized("Your session has expired, please log in again")
    except (jwt.InvalidTokenError, KeyError, InvalidId):
        raise unauthorized("Invalid login token, please log in again")

    user = database.users.find_one({"_id": user_id})
    if user is None:
        raise unauthorized("This account no longer exists")
    return user


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterIn):
    user = {
        "name": body.name,
        "email": body.email,
        "passwordHash": hash_password(body.password),
        "createdAt": datetime.now(timezone.utc),
    }
    try:
        result = database.users.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(status.HTTP_409_CONFLICT, detail="An account with this email already exists")

    user["_id"] = result.inserted_id
    return {"token": create_token(user), "user": public_user(user)}


@router.post("/login")
def login(body: LoginIn):
    user = database.users.find_one({"email": body.email})
    password_hash = user["passwordHash"] if user else _DUMMY_HASH.decode("utf-8")
    if not verify_password(body.password, password_hash) or user is None:
        raise unauthorized("Wrong email or password")
    return {"token": create_token(user), "user": public_user(user)}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return public_user(user)
