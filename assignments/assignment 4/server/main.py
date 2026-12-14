"""
main.py - LAMA Retail backend (Assignment 4). FastAPI + MongoDB.

REST API
    GET  /api/products            all products                         200
    GET  /api/products/{id}       one product                          200 / 404
    POST /api/auth/register       create an account, returns a token   201 / 400 / 409
    POST /api/auth/login          log in, returns a token              200 / 400 / 401
    GET  /api/auth/me             the logged-in user                   200 / 401
    POST /api/orders              place an order (login required)      201 / 400 / 401
    GET  /api/orders              my orders (login required)           200 / 401

Custom middleware
    request_logger  - logs every request: method, path, status code and time taken
    get_current_user (auth.py) - the auth check used by the protected routes

The frontend (../frontend) is served from the same server at http://localhost:8000/.

Run:  uvicorn main:app --reload --port 8000   (see README.md)
"""

import logging
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

import auth
import database
import orders
import products
from schemas import PATTERN_MESSAGES

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
request_log = logging.getLogger("lama.requests")

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.init_db()  # ping MongoDB, create indexes, seed products on first run
    yield
    database.client.close()


app = FastAPI(title="LAMA Retail API", version="1.0", lifespan=lifespan)


# ---------------------------------------------------------------------------
# Custom middleware: request logger
# ---------------------------------------------------------------------------
@app.middleware("http")
async def request_logger(request: Request, call_next):
    started = time.perf_counter()
    response = await call_next(request)
    took_ms = (time.perf_counter() - started) * 1000
    # Only method, path and status: never headers or bodies (they can hold passwords and tokens)
    request_log.info("%s %s -> %d (%.1f ms)", request.method, request.url.path, response.status_code, took_ms)
    response.headers["X-Response-Time-ms"] = f"{took_ms:.1f}"
    return response


# ---------------------------------------------------------------------------
# Bad request bodies -> 400 with a readable message (FastAPI's default would be 422)
# ---------------------------------------------------------------------------
@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    problems = []
    for error in exc.errors():
        field = ".".join(str(part) for part in error["loc"] if part not in ("body", "query", "path"))
        message = error["msg"].removeprefix("Value error, ")
        if error["type"] == "string_pattern_mismatch":
            message = PATTERN_MESSAGES.get(str(error["loc"][-1]), "Has the wrong format")
        problems.append({"field": field or "body", "message": message})
    summary = "; ".join(f"{p['field']}: {p['message']}" for p in problems)
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"detail": f"Invalid request - {summary}", "errors": problems},
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
app.include_router(products.router)
app.include_router(auth.router)
app.include_router(orders.router)


@app.api_route("/api/{rest:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"], include_in_schema=False)
def unknown_api_route(rest: str):
    return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={"detail": f"No API route /api/{rest}"})


# Everything that is not /api/... is the website (registered last so the API wins)
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
