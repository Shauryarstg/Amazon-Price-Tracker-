<div align="center">

# Amazon Price Tracker 🛒

**Multi-user full-stack price monitoring, SQLite time-series tracking, and email alerting for Amazon India (`amazon.in`).**

![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Resend](https://img.shields.io/badge/Alerts-Resend%20API-000000?style=flat-square)

</div>

---

A multi-user web application and CLI tool that monitors Amazon India product prices, isolates every user's watchlist in **SQLite**, visualizes price trends in an interactive **React + Tailwind CSS** dashboard powered by **Recharts**, and dispatches transactional HTML email alerts via the **Resend API** directly to each user's registered email address.

## ✨ Key Features

### 1. 🔐 User Authentication & Security

* **Secure Registration & Login:** Individual user accounts with authentication.
* **Password Protection:** Salted scrypt password hashing for secure credential storage.
* **JWT Authentication:** Signed HS256 bearer tokens with a 7-day expiry.
* **Private Watchlists:** Users can access and manage only their own products and price history.
* **Session Management:** Automatic handling of expired or invalid authentication sessions.

### 2. 📦 Smart Product Tracking

* **Amazon URL Integration:** Add products directly using their Amazon India URLs.
* **Automatic Product Fetching:** Fetch product titles and current prices when adding a product.
* **Custom Target Prices:** Set individual price thresholds for every tracked product.
* **Full CRUD Operations:** Add, view, edit, and delete products from your watchlist.
* **Inline Confirmation:** Confirmation before removing tracked products.

### 3. 📉 Interactive Price Analytics

* **Price History Visualization:** Interactive area and line charts powered by Recharts.
* **Target Price Reference:** Dashed reference line indicating the desired purchase price.
* **Price Statistics:** Displays minimum, average, and maximum recorded prices.
* **Dynamic Tooltips:** View detailed price information across historical data points.
* **Theme-Aware Charts:** Visualizations automatically adapt to the selected theme.

### 4. 📧 Automated Email Notifications

* **Price-Drop Alerts:** Receive notifications when a product reaches or falls below its target price.
* **Personalized Notifications:** Emails are sent directly to the registered email address of the user tracking the product.
* **Resend Integration:** Transactional HTML emails delivered through the Resend API.
* **Individual Alert Handling:** Each notification is associated with its respective product owner.

### 5. 📊 Modern Dashboard

* **KPI Summary Cards:** Quick overview of tracked products and price-monitoring activity.
* **Smart Filtering:** Filter products by All, Target Hit, Close, and Tracking.
* **Product Search:** Quickly find products in your watchlist.
* **Dark & Light Mode:** Switch between themes with preferences persisted in localStorage.
* **Toast Notifications:** Instant feedback for application actions.
* **Responsive Interface:** Modern React 19 and Tailwind CSS v4 design.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend API** | Python 3.9+, FastAPI, Uvicorn, Pydantic v2 |
| **Auth** | Salted `hashlib.scrypt` password hashing, `HS256` JWT bearer tokens (stdlib) |
| **Database** | SQLite (`sqlite3`, `users`, `products`, and `price_history` with FK cascades) |
| **Scraper & Alerts** | `requests`, `beautifulsoup4`, `lxml`, `python-dotenv`, `resend` |
| **Frontend UI** | React 19, Vite, Tailwind CSS v4, Lucide React, Recharts |
| **Deployment** | Render (`render.yaml`) + Vercel (`frontend/vercel.json`) |

## 📁 Project Structure

```text
Price_Tracker/
├── backend/
│   ├── __init__.py
│   ├── auth.py            # scrypt password hashing, HS256 JWT tokens & FastAPI dependency
│   ├── main.py            # FastAPI routes (auth + protected dashboard), CORS, lifespan init
│   ├── database.py        # SQLite schema, safe migration & user-scoped CRUD
│   ├── schemas.py         # Pydantic request/response validation models
│   ├── scraper.py         # Reusable scraping & Resend email alert functions
│   └── requirements.txt   # Backend Python dependencies
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js     # Vite + Tailwind v4 plugin + /api proxy to :8000
│   ├── vercel.json        # SPA rewrite configuration for Vercel
│   ├── .env.example       # Template for VITE_API_URL
│   └── src/
│       ├── api.js         # Fetch wrapper with Bearer token & 401 session handling
│       ├── App.jsx        # Auth gating, dashboard orchestration & theme state
│       ├── index.css      # Tailwind v4 & dark/light theme styling
│       ├── utils/format.js
│       └── components/
│           ├── AuthPage.jsx
│           ├── Header.jsx
│           ├── StatsGrid.jsx
│           ├── ProductList.jsx
│           ├── PriceChart.jsx
│           └── AddProductModal.jsx
├── Price_Tracker.py       # Standalone CLI runner (shares SQLite DB)
├── render.yaml            # Render deployment blueprint for backend
├── requirements.txt       # Root Python dependencies
├── .env.example           # Environment variable template
├── .gitignore
└── README.md
```

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| `GET` | `/api/health` | Public | Health check |
| `GET` | `/api/status` | Public | Email alert delivery status (no secrets exposed) |
| `POST` | `/api/auth/register` | Public | Create a new account and return a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate and return a JWT |
| `GET` | `/api/auth/me` | Bearer | Get the currently signed-in user |
| `GET` | `/api/summary` | Bearer | KPI metrics for the signed-in user |
| `GET` | `/api/products` | Bearer | List the signed-in user's tracked products |
| `POST` | `/api/products` | Bearer | Add a tracked product (optional auto-fetch) |
| `PATCH` | `/api/products/{id}` | Bearer | Update title, URL, or target price |
| `DELETE` | `/api/products/{id}` | Bearer | Delete a product and its history |
| `GET` | `/api/history?product_id={id}` | Bearer | Fetch price history for the user's products |
| `POST` | `/api/check` | Bearer | Scrape all of the user's tracked products |
| `POST` | `/api/products/{id}/check` | Bearer | Scrape one product and alert the owner if hit |

## ⚠️ Notes & Disclaimer

- Selectors and INR (`₹`) parsing target **Amazon India (`amazon.in`)**.
- Cloud server IPs (e.g., Render/Railway) may encounter Amazon rate limits or CAPTCHAs more frequently than local connections.
- Intended strictly for **personal and educational use**.
