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

## ✨ Features

- **User Authentication & Private Watchlists:** Sign up / sign in with salted `scrypt` password hashing and signed `HS256` bearer tokens (7-day expiry). Each user sees and manages only their own products and price history.
- **Per-User Email Alerts:** Price-drop notifications via Resend are sent directly to the account email of the user tracking the product.
- **Modern Web Dashboard:** Responsive React 19 + Tailwind CSS v4 interface with a **dark/light mode toggle** (dark by default, persisted in `localStorage`), KPI summary cards, search, status filter pills (`All`, `Target Hit`, `Close`, `Tracking`), and toast notifications.
- **Interactive Price History Charts:** Recharts area/line visualization with theme-aware colors, custom tooltips, min/avg/max statistics, and a dashed target-price reference line.
- **Full CRUD Watchlist:** Add Amazon product URLs (with optional auto-fetch of title and current price), edit target thresholds, and remove products with inline confirmation.
- **One-Click & Bulk Price Checks:** Trigger a live scrape for a single product or your entire watchlist directly from the UI.
- **Deployment Ready:** Configured with `VITE_API_URL`, dynamic `ALLOWED_ORIGINS` CORS, `DATABASE_URL` for hosted Postgres, `frontend/vercel.json`, and `render.yaml`.
- **Shared CLI Runner:** `Price_Tracker.py` reuses the same SQLite database and scraper module for headless checks.

## 🔄 Architecture

```mermaid
flowchart LR
    U["React + Vite + Tailwind<br/>(Vercel / :5173)"] -->|"REST API + Bearer JWT"| A["FastAPI + Uvicorn<br/>(Render / :8000)"]
    CLI["Price_Tracker.py<br/>(Optional CLI)"] --> DB
    A -->|"Auth (scrypt + HS256)"| AUTH["auth.py"]
    A -->|"User-Scoped SQL CRUD"| DB["SQLite Database<br/>(price_tracker.db)"]
    A -->|"HTTP GET (15s timeout)"| AMZ["Amazon India<br/>Product Page"]
    AMZ -->|"HTML DOM"| P["BeautifulSoup + lxml<br/>Parser"]
    P -->|"Title & Price"| DB
    A -->|"Price <= Target?"| R["Resend API<br/>(To User Email)"]
    ENV[".env / Env Vars"] --> A
```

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

## 🚀 Local Setup

### Prerequisites

- **Python 3.9+**
- **Node.js (LTS)** and **npm**
- A [**Resend**](https://resend.com/) account and API key *(optional for browsing; required to send email alerts)*

### 1. Clone & Configure Environment

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

Copy `.env.example` to `.env` and fill in your values:

| Variable | Required | Description |
| --- | :---: | --- |
| `JWT_SECRET` | Yes (prod) | Long random secret used to sign login tokens |
| `RESEND_API_KEY` | For alerts | Resend API authentication key |
| `SENDER_EMAIL` | For alerts | Verified sender address (or `onboarding@resend.dev`) |
| `ALLOWED_ORIGINS` | In prod | Comma-separated frontend URLs allowed by CORS |
| `DATABASE_URL` | In prod | Postgres connection string. Keeps accounts and products after restarts |
| `DATABASE_PATH` | Optional | Local SQLite file path. Ignored when `DATABASE_URL` is set |

> [!CAUTION]
> Never commit `.env` or hardcode API keys/secrets. `.gitignore` excludes `.env`, `*.db`, `node_modules/`, and `frontend/dist/`.

### 2. Start the Backend API

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

- API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`

### 3. Start the Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`**, create your account, and start tracking products.

> **Note:** On an existing local database migrating from the single-user version, pre-existing products are automatically assigned to the **first account** you register.

## 🌐 Deploying Live (Render + Vercel)

### 1. Deploy Backend on Render
1. Push this repository to GitHub.
2. In [Render](https://render.com/), choose **New → Blueprint** (or **Web Service**) and select your repo — `render.yaml` configures:
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check:** `/api/health`
3. Create a Postgres database (Neon’s free plan keeps the data). Copy its connection string.
4. In Render’s Environment tab, set `DATABASE_URL` to that string, plus `RESEND_API_KEY` and `SENDER_EMAIL`. `JWT_SECRET` is auto-generated.
5. Copy your deployed backend URL (e.g., `https://amazon-price-tracker-api.onrender.com`).

> [!IMPORTANT]
> `DATABASE_URL` is what makes the watchlist survive Render restarts and free-tier sleep. Without it, the API falls back to a local SQLite file, and that file is wiped whenever the free service restarts. Sign up and add products again after the first deploy that points at Postgres; older SQLite rows are not copied over.

### 2. Deploy Frontend on Vercel
1. In [Vercel](https://vercel.com/), import the same GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add the environment variable:
   ```env
   VITE_API_URL=https://amazon-price-tracker-api.onrender.com/api
   ```
4. Deploy — `frontend/vercel.json` handles SPA routing automatically.

### 3. Enable CORS on Render
Back in Render, set `ALLOWED_ORIGINS` to your live Vercel URL (e.g., `https://your-app.vercel.app`) and redeploy/restart the service.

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

## ⌨️ CLI Mode *(Optional)*

```bash
python Price_Tracker.py
```

Checks all products stored in SQLite and sends alerts to each product owner's email address (falling back to `RECEIVER_EMAIL` for unowned rows).

## ⚠️ Notes & Disclaimer

- Selectors and INR (`₹`) parsing target **Amazon India (`amazon.in`)**.
- Cloud server IPs (e.g., Render/Railway) may encounter Amazon rate limits or CAPTCHAs more frequently than local connections.
- Intended strictly for **personal and educational use**.

## 📄 License

No license file is included yet. Add one (e.g., the [MIT License](https://choosealicense.com/licenses/mit/)) before publishing publicly.
