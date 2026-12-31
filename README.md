<div align="center">

# Amazon Price Tracker 🛒

![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Resend](https://img.shields.io/badge/Alerts-Resend%20API-000000?style=flat-square)

</div>

## 🎯 Overview

Amazon Price Tracker is a multi-user web application designed to monitor Amazon India product prices, track price fluctuations, and notify users when their desired prices are reached.

Built using Python FastAPI, SQLite, and React, the application combines automated web scraping with an interactive analytics dashboard to provide a seamless price-monitoring experience.

Each user has a private watchlist, independent price history, and personalized email notifications, ensuring that product data remains isolated across accounts.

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

## 🔄 System Architecture

The application follows a modular client-server architecture:

1. **Frontend:** React dashboard handles authentication, product management, analytics, and user interactions.
2. **Backend API:** FastAPI manages authentication, protected endpoints, product operations, and price-check requests.
3. **Database:** SQLite stores user accounts, tracked products, and historical price records with user-level isolation.
4. **Scraping Engine:** Requests and BeautifulSoup extract product information and current prices from Amazon India.
5. **Email Service:** Resend delivers personalized price-drop notifications to the respective users.

---

## 🛠️ Technology Stack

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

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Backend health check |
| GET | `/api/status` | Public | Email delivery status |
| POST | `/api/auth/register` | Public | Register a new account |
| POST | `/api/auth/login` | Public | Authenticate and receive JWT |
| GET | `/api/auth/me` | Bearer | Get current user information |
| GET | `/api/summary` | Bearer | Retrieve dashboard KPI metrics |
| GET | `/api/products` | Bearer | List user's tracked products |
| POST | `/api/products` | Bearer | Add a product to watchlist |
| PATCH | `/api/products/{id}` | Bearer | Update product details or target price |
| DELETE | `/api/products/{id}` | Bearer | Delete product and its history |
| GET | `/api/history?product_id={id}` | Bearer | Retrieve product price history |
| POST | `/api/check` | Bearer | Check all tracked products |
| POST | `/api/products/{id}/check` | Bearer | Check an individual product |

---

## ⚠️ Notes & Disclaimer

* The scraper and INR (₹) price parsing are designed specifically for Amazon India (`amazon.in`).
* Amazon may introduce rate limits, CAPTCHA challenges, or changes to its page structure that affect scraping reliability.
* Cloud hosting providers may encounter more frequent blocking than local connections.
* Email alerts require valid Resend API credentials and an appropriately configured sender address.
* The application is intended for personal and educational use.

---
