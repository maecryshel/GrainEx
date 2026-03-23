# 🌾 GrainEx — Global Grain Indices Platform

A financial-grade web application for tracking, analyzing, and paper-trading global grain commodity indices (Wheat, Corn, Rice, Soybean) — inspired by the clean UX of Coinbase.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📊 Market Dashboard | Live grain price cards with 24h change, volume, mini-charts |
| 📈 Interactive Charts | Area + volume charts with 1D/7D/1M/3M/1Y filters (Recharts) |
| 💰 Trade Simulator | Full BUY/SELL paper trading with order panel + fee calculation |
| 🗂️ Portfolio Tracker | Holdings breakdown, P&L, donut allocation chart |
| 🔔 Notifications | Real-time trade confirmations with read/unread state |
| 🔐 Auth | JWT-based login/register with demo account |
| 📱 Responsive | Mobile-first layout, works on all screen sizes |

---

## 🏗️ Architecture

```
grain-indices/
├── frontend/               # React 18 + TypeScript + Tailwind CSS
│   └── src/
│       ├── components/     # Reusable UI (layout, charts, ui)
│       ├── features/       # Page-level features (dashboard, trade, portfolio…)
│       ├── services/       # Market data provider (mock/live swappable)
│       ├── store/          # Zustand state management
│       ├── hooks/          # Custom hooks (useLivePrices, usePriceDirection)
│       ├── types/          # TypeScript interfaces
│       └── utils/          # Formatters, helpers
│
└── backend/                # Node.js + Express + TypeScript
    └── src/
        ├── controllers/    # Route handlers (S — single responsibility)
        ├── services/       # Business logic (AuthService, TradeService, MarketDataService)
        ├── repositories/   # Data access layer (D — dependency inversion)
        ├── routes/         # Express routers
        ├── middleware/     # Auth (JWT), error handling, rate limiting
        ├── models/         # TypeScript types / DTOs
        └── utils/          # DB pool, JWT helpers, response helpers, migrations
```

### SOLID Principles Applied

- **S** — Each class/module has one job: `AuthService` only handles auth, `PortfolioRepository` only handles DB access
- **O** — `IMarketDataProvider` interface lets you add new grain indices or swap live APIs without changing controllers
- **L** — `MockMarketDataProvider` and any live provider are substitutable via the same `IMarketDataProvider` interface
- **I** — Separate interfaces for trading, auth, and market data — no fat interfaces
- **D** — Controllers depend on service abstractions, services depend on repository abstractions

---

## 🚀 Quick Start

### Option 1 — Frontend Only (Recommended for evaluation)

The frontend runs fully standalone with mock data — **no backend or database needed**.

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

Login with any email/password, or click **"Continue with Demo Account"**.

---

### Option 2 — Full Stack with Docker

```bash
# From project root
cp backend/.env.example backend/.env
docker-compose up --build
```

Services:
- Frontend → http://localhost:3000
- Backend API → http://localhost:4000
- PostgreSQL → localhost:5432

---

### Option 3 — Manual Full Stack

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials

npm install
npm run dev         # dev server with hot reload
# or
npm run build && npm start   # production
```

Run migrations (first time only):
```bash
npm run db:migrate
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |

### Markets
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/markets` | — | All grain indices |
| GET | `/api/markets/:id` | — | Single grain by ID |
| GET | `/api/markets/:id/history?filter=1D` | — | Price history (`1D`,`7D`,`1M`,`3M`,`1Y`) |

### Trades & Portfolio
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/trades` | ✅ | Execute BUY or SELL |
| GET | `/api/trades/portfolio` | ✅ | Full portfolio + holdings + trades |

**Execute Trade Body:**
```json
{
  "grainId": "wheat",
  "type": "BUY",
  "quantity": 10.5
}
```

---

## 🎨 Design System

| Token | Value |
|---|---|
| Font (body) | DM Sans |
| Font (display) | Playfair Display |
| Font (numbers) | JetBrains Mono |
| Background | `#fafaf7` (warm off-white) |
| Border | `#e2e2d0` |
| Text primary | `#1a1a0e` |
| Text muted | `#9a9a70` |
| Green (up) | `#16a34a` |
| Red (down) | `#dc2626` |
| Amber (wheat) | `#d97706` |

---

## 🌾 Grain Indices

| ID | Symbol | Name | Unit |
|---|---|---|---|
| `wheat` | WHEAT | Wheat Index | per bushel |
| `corn` | CORN | Corn Index | per bushel |
| `rice` | RICE | Rice Index | per cwt |
| `soybean` | SOY | Soybean Index | per bushel |

To add a new grain: add an entry to `GRAINS` in `frontend/src/services/marketData.ts` (frontend) and `MockMarketDataProvider` in `backend/src/services/MarketDataService.ts` (backend). No other files need changes — open/closed principle.

---

## 🧪 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS v3 |
| State | Zustand (persisted) |
| Charts | Recharts |
| Icons | Lucide React |
| Routing | React Router v6 |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16 |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Containerization | Docker + Docker Compose |

---

## 📄 License

MIT — free to use, modify, and distribute.
