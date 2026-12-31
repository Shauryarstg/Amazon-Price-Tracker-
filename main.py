"""FastAPI backend for the multi-user Amazon Price Tracker dashboard."""

from __future__ import annotations

import os
import sqlite3
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware

from backend import database as db
from backend.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from backend.schemas import (
    AuthResponse,
    CheckResultItem,
    CheckSummary,
    DashboardSummary,
    EmailStatus,
    HistoryPoint,
    LoginRequest,
    ProductCreate,
    ProductOut,
    ProductUpdate,
    RegisterRequest,
    UserOut,
)
from backend.scraper import get_email_config, scrape_product, send_price_alert


def _get_allowed_origins() -> list[str]:
    raw = os.getenv("ALLOWED_ORIGINS", "").strip()
    defaults = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]
    if not raw:
        return defaults
    extras = [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]
    return list(dict.fromkeys([*defaults, *extras]))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.init_db()
    yield


app = FastAPI(
    title="Amazon Price Tracker API",
    description="Multi-user REST API powering the Amazon India Price Tracker dashboard.",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _run_check_for_product(product: dict, recipient_email: str) -> CheckResultItem:
    product_id = product["id"]
    url = product["url"]
    target_price = float(product["target_price"])

    try:
        scraped = scrape_product(url)
        title = scraped["title"]
        price = float(scraped["price"])
        checked_at = db.record_price(product_id, price, title=title)

        email_sent = False
        email_error: Optional[str] = None
        if price <= target_price:
            status_label = "target_reached"
            try:
                if get_email_config()["configured"]:
                    email_sent = send_price_alert(
                        title, price, url, recipient_email=recipient_email
                    )
            except Exception as exc:
                email_error = f"Alert email failed: {exc}"
        else:
            status_label = "tracking"

        return CheckResultItem(
            product_id=product_id,
            title=title,
            status=status_label,
            price=price,
            target_price=target_price,
            email_sent=email_sent,
            error=email_error,
            checked_at=checked_at,
        )
    except Exception as exc:
        return CheckResultItem(
            product_id=product_id,
            title=product["title"],
            status="error",
            price=product.get("current_price"),
            target_price=target_price,
            email_sent=False,
            error=str(exc),
        )


# ==========================================================
# PUBLIC ROUTES
# ==========================================================

@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/status", response_model=EmailStatus)
def email_status() -> dict:
    return get_email_config()


# ==========================================================
# AUTHENTICATION ROUTES
# ==========================================================

@app.post(
    "/api/auth/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(payload: RegisterRequest) -> AuthResponse:
    password_hash = hash_password(payload.password)
    try:
        user = db.create_user(payload.name, payload.email, password_hash)
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    token = create_access_token(user["id"], user["email"])
    return AuthResponse(access_token=token, user=UserOut(**user))


@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    user_row = db.get_user_by_email(payload.email)
    if not user_row or not verify_password(payload.password, user_row["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    public_user = {
        "id": user_row["id"],
        "name": user_row["name"],
        "email": user_row["email"],
        "created_at": user_row["created_at"],
    }
    token = create_access_token(public_user["id"], public_user["email"])
    return AuthResponse(access_token=token, user=UserOut(**public_user))


@app.get("/api/auth/me", response_model=UserOut)
def get_me(current_user: dict = Depends(get_current_user)) -> UserOut:
    return UserOut(**current_user)


# ==========================================================
# PROTECTED DASHBOARD ROUTES
# ==========================================================

@app.get("/api/summary", response_model=DashboardSummary)
def dashboard_summary(current_user: dict = Depends(get_current_user)) -> dict:
    return db.get_summary(current_user["id"])


@app.get("/api/products", response_model=list[ProductOut])
def list_products(current_user: dict = Depends(get_current_user)) -> list[dict]:
    return db.list_products(current_user["id"])


@app.get("/api/products/{product_id}", response_model=ProductOut)
def get_product(
    product_id: int, current_user: dict = Depends(get_current_user)
) -> dict:
    product = db.get_product(product_id, current_user["id"])
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    return product


@app.post(
    "/api/products",
    response_model=ProductOut,
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    payload: ProductCreate, current_user: dict = Depends(get_current_user)
) -> dict:
    title = (payload.title or "").strip()
    initial_price = payload.current_price

    if payload.auto_fetch and (not title or initial_price is None):
        try:
            scraped = scrape_product(str(payload.url))
            if not title:
                title = scraped["title"]
            if initial_price is None:
                initial_price = scraped["price"]
        except Exception:
            if not title:
                title = "Amazon Product"

    if not title:
        title = "Amazon Product"

    try:
        return db.create_product(
            user_id=current_user["id"],
            title=title,
            url=str(payload.url),
            target_price=payload.target_price,
            initial_price=initial_price,
        )
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You are already tracking a product with this URL.",
        )


@app.patch("/api/products/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    current_user: dict = Depends(get_current_user),
) -> dict:
    try:
        updated = db.update_product(
            product_id=product_id,
            user_id=current_user["id"],
            title=payload.title,
            target_price=payload.target_price,
            url=str(payload.url) if payload.url is not None else None,
        )
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have another tracked product using this URL.",
        )

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    return updated


@app.delete("/api/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int, current_user: dict = Depends(get_current_user)
) -> None:
    deleted = db.delete_product(product_id, current_user["id"])
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )


@app.get("/api/history", response_model=list[HistoryPoint])
def list_history(
    product_id: Optional[int] = Query(default=None),
    limit: int = Query(default=200, ge=1, le=1000),
    current_user: dict = Depends(get_current_user),
) -> list[dict]:
    if product_id is not None and not db.get_product(product_id, current_user["id"]):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    return db.get_history(
        user_id=current_user["id"], product_id=product_id, limit=limit
    )


@app.post("/api/check", response_model=CheckSummary)
def check_all_prices(
    current_user: dict = Depends(get_current_user),
) -> CheckSummary:
    products = db.list_products(current_user["id"])
    results = [
        _run_check_for_product(p, recipient_email=current_user["email"])
        for p in products
    ]
    failed = sum(1 for r in results if r.status == "error")
    alerts = sum(1 for r in results if r.status == "target_reached")
    return CheckSummary(
        total=len(results),
        succeeded=len(results) - failed,
        alerts_triggered=alerts,
        failed=failed,
        results=results,
    )


@app.post("/api/products/{product_id}/check", response_model=CheckResultItem)
def check_single_product(
    product_id: int, current_user: dict = Depends(get_current_user)
) -> CheckResultItem:
    product = db.get_product(product_id, current_user["id"])
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    return _run_check_for_product(product, recipient_email=current_user["email"])
