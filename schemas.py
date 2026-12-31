"""Pydantic request and response schemas for the Price Tracker API."""

from __future__ import annotations

import re
from typing import Optional

from pydantic import BaseModel, Field, HttpUrl, field_validator

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., min_length=5, max_length=254)
    password: str = Field(..., min_length=6, max_length=128)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Name must be at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Please enter a valid email address.")
        return cleaned


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=254)
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ProductCreate(BaseModel):
    url: HttpUrl
    target_price: float = Field(..., gt=0, description="Target price in INR")
    title: Optional[str] = Field(default=None, max_length=300)
    current_price: Optional[float] = Field(default=None, gt=0)
    auto_fetch: bool = Field(
        default=True,
        description="Attempt to fetch the title and current price immediately",
    )

    @field_validator("url", mode="before")
    @classmethod
    def normalize_url_scheme(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            if stripped and not re.match(r"^https?://", stripped, re.IGNORECASE):
                return f"https://{stripped}"
            return stripped
        return value

    @field_validator("url")
    @classmethod
    def validate_amazon_url(cls, value: HttpUrl) -> HttpUrl:
        host = (value.host or "").lower()
        if "amazon." not in host and "amzn." not in host:
            raise ValueError("Please provide a valid Amazon product URL.")
        return value


class ProductUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=300)
    target_price: Optional[float] = Field(default=None, gt=0)
    url: Optional[HttpUrl] = None

    @field_validator("url", mode="before")
    @classmethod
    def normalize_url_scheme(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            if not stripped:
                return None
            if not re.match(r"^https?://", stripped, re.IGNORECASE):
                return f"https://{stripped}"
            return stripped
        return value

    @field_validator("url")
    @classmethod
    def validate_amazon_url(cls, value: Optional[HttpUrl]) -> Optional[HttpUrl]:
        if value is not None:
            host = (value.host or "").lower()
            if "amazon." not in host and "amzn." not in host:
                raise ValueError("Please provide a valid Amazon product URL.")
        return value


class ProductOut(BaseModel):
    id: int
    title: str
    url: str
    target_price: float
    current_price: Optional[float] = None
    lowest_price: Optional[float] = None
    highest_price: Optional[float] = None
    previous_price: Optional[float] = None
    price_change: Optional[float] = None
    history_count: int = 0
    alert_triggered: bool = False
    last_checked: Optional[str] = None
    created_at: str


class HistoryPoint(BaseModel):
    id: int
    product_id: int
    product_title: str
    price: float
    checked_at: str


class CheckResultItem(BaseModel):
    product_id: int
    title: str
    status: str  # "target_reached" | "tracking" | "error"
    price: Optional[float] = None
    target_price: float
    email_sent: bool = False
    error: Optional[str] = None
    checked_at: Optional[str] = None


class CheckSummary(BaseModel):
    total: int
    succeeded: int
    alerts_triggered: int
    failed: int
    results: list[CheckResultItem]


class DashboardSummary(BaseModel):
    total_products: int
    alerts_triggered: int
    close_to_target: int
    lowest_price: Optional[float] = None
    total_potential_savings: float
    total_checks: int
    last_checked: Optional[str] = None


class EmailStatus(BaseModel):
    configured: bool
    has_api_key: bool
    has_sender_email: bool
    sender_domain: Optional[str] = None
