"""Standalone CLI runner for the Amazon Price Tracker (uses shared SQLite DB)."""

import os

from backend import database as db
from backend.scraper import get_email_config, scrape_product, send_price_alert


def main() -> None:
    print("=" * 60)
    print(" AMAZON PRICE TRACKER (SQLite CLI)")
    print("=" * 60)

    db.init_db()
    products = db.list_all_products_with_owners()

    if not products:
        print("No products found in the database. Add products via the web UI.")
        return

    email_ready = get_email_config()["configured"]
    fallback_email = os.getenv("RECEIVER_EMAIL", "").strip()

    for product in products:
        product_id = product["id"]
        url = product["url"]
        target_price = float(product["target_price"])
        recipient = (product.get("owner_email") or fallback_email).strip()

        print(f"\nChecking: {product['title']}")
        try:
            scraped = scrape_product(url)
            title = scraped["title"]
            price = float(scraped["price"])
            db.record_price(product_id, price, title=title)

            if price <= target_price:
                print(
                    f"Target price reached! Current: ₹{price:,.2f} <= Target: ₹{target_price:,.2f}"
                )
                if email_ready and recipient:
                    print(f"Sending email alert to {recipient}...")
                    send_price_alert(title, price, url, recipient_email=recipient)
                    print("Email sent successfully.")
                else:
                    print("Email alert skipped (missing Resend config or recipient email).")
            else:
                print(f"Current Price : ₹{price:,.2f}")
                print(f"Target Price  : ₹{target_price:,.2f}")
        except Exception as exc:
            print(f"Error : {exc}")


if __name__ == "__main__":
    main()
