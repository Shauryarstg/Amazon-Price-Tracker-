"""Reusable scraping and email alert utilities for the Amazon Price Tracker."""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any, Optional

import requests
import resend
from bs4 import BeautifulSoup
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/150.0.7871.101 Safari/537.36"
    ),
    "Accept-Language": "en-IN,en;q=0.9",
    "Accept": (
        "text/html,application/xhtml+xml,application/xml;q=0.9,"
        "image/webp,*/*;q=0.8"
    ),
}

REQUEST_TIMEOUT = 15


def get_email_config() -> dict[str, Any]:
    """Return email delivery configuration status without exposing secrets."""
    api_key = os.getenv("RESEND_API_KEY", "").strip()
    sender = os.getenv("SENDER_EMAIL", "").strip()

    configured = bool(api_key and sender)
    return {
        "configured": configured,
        "has_api_key": bool(api_key),
        "has_sender_email": bool(sender),
        "sender_domain": sender.split("@")[1] if "@" in sender else None,
    }


def _parse_price(raw_text: str) -> float:
    cleaned = raw_text.replace("₹", "").replace(",", "").strip()
    match = re.search(r"\d+(?:\.\d{1,2})?", cleaned)
    if not match:
        raise ValueError(f"Could not parse price from '{raw_text}'.")
    return float(match.group(0))


def scrape_product(url: str) -> dict[str, Any]:
    """Fetch an Amazon India product page and extract its title and INR price."""
    session = requests.Session()
    response = session.get(url, headers=HEADERS, timeout=REQUEST_TIMEOUT)

    if response.status_code != 200:
        raise RuntimeError(
            f"Failed to load page (Status Code: {response.status_code})"
        )

    soup = BeautifulSoup(response.content, "lxml")

    title_tag = soup.find("span", id="productTitle")
    if not title_tag:
        raise ValueError(
            "Product title not found (page layout changed or blocked by CAPTCHA)."
        )
    title = title_tag.text.strip().split(" with ")[0]

    price_tag = soup.find("span", class_="a-offscreen")
    if not price_tag:
        raise ValueError(
            "Product price not found (item may be unavailable or blocked)."
        )
    price = _parse_price(price_tag.text)

    return {"title": title, "price": price}


def send_price_alert(
    title: str,
    price: float,
    url: str,
    recipient_email: Optional[str] = None,
) -> bool:
    """Send an HTML price-drop email via Resend to the specified recipient."""
    api_key = os.getenv("RESEND_API_KEY", "").strip()
    sender = os.getenv("SENDER_EMAIL", "").strip()
    receiver = (recipient_email or os.getenv("RECEIVER_EMAIL", "")).strip()

    if not all([api_key, sender, receiver]):
        raise ValueError(
            "Missing email configuration. Set RESEND_API_KEY and SENDER_EMAIL "
            "in the environment."
        )

    resend.api_key = api_key
    resend.Emails.send({
        "from": sender,
        "to": [receiver],
        "subject": f"Amazon Price Alert: {title[:50]}",
        "html": f"""
        <h2>Amazon Price Alert!</h2>
        <p><strong>{title}</strong></p>
        <p>Current Price: <strong>&#8377;{price:,.2f}</strong></p>
        <p>The product has reached your target price.</p>
        <p><a href="{url}">View on Amazon</a></p>
        <p>Happy Shopping!</p>
        """,
    })
    return True
