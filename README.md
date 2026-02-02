# CivicReach Locator

**Community-Verified Hyperlocal Service Discovery Platform**

CivicReach Locator connects users with nearby essential service providers (tailors, electricians, cobblers) using geospatial search and community trust signals.

## Objectives

- **Fast local service discovery** — Find providers within a configurable radius
- **Geospatial search** — MongoDB 2dsphere indexes for low-latency proximity queries
- **Community trust** — Photos and confirmations drive a trust badge
- **Location-first UX** — User location powers real-time discovery
- **Informal economy support** — Designed for local, community-verified vendors

## Tech Stack

| Layer    | Technology        |
|----------|-------------------|
| Frontend | React (Vite)       |
| Backend  | FastAPI            |
| Database | MongoDB (2dsphere) |
| Deploy   | Vercel (frontend), Render (backend) |

## Architecture

1. User shares location in the browser.
2. Frontend sends `longitude`, `latitude`, `radius_meters`, and optional `service_type` to the backend.
3. Backend runs a `$near` geospatial query on MongoDB.
4. Trust score is computed from `community_photos_count` and `confirmations_count`.
5. Results (sorted by distance) and trust badges are returned in real time.

## Project Structure

```
civic reach locator/
├── backend/           # FastAPI + MongoDB
│   ├── app/
│   │   ├── main.py    # API + discover + provider detail
│   │   ├── database.py
│   │   ├── schemas.py
│   │   ├── trust.py   # Trust score & badge
│   │   └── config.py
│   ├── scripts/
│   │   └── seed_providers.py
│   └── requirements.txt
├── frontend/          # React (Vite)
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── types.ts
│   │   └── components/
│   └── package.json
└── README.md
```

## Quick Start

### Backend

1. **MongoDB** — Run MongoDB locally or use Atlas. Create a database (e.g. `civicreach`).

2. **Environment**

   ```bash
   cd backend
   cp .env.example .env
   # Edit .env: MONGODB_URI, DB_NAME, etc.
   ```

3. **Install & run**

   ```bash
   pip install -r requirements.txt
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

4. **Seed sample data**

   ```bash
   python -m scripts.seed_providers
   ```

### Frontend

1. **Install & run**

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

2. Open the app, click **Use my location**, and (optionally) set radius and service type. Results load from the backend.

### API proxy (local dev)

Frontend `vite.config.ts` proxies `/api` to `http://localhost:8000`, so the app calls `/api/discover` etc. without CORS issues.

## Environment

### Backend (Render / local)

- `MONGODB_URI` — MongoDB connection string
- `DB_NAME` — Database name (default: `civicreach`)

### Frontend (Vercel / local)

- `VITE_API_URL` — Backend base URL (e.g. `https://your-api.onrender.com`). In dev, leave unset to use `/api` proxy.

## Deployment

- **Frontend (Vercel):** Connect the `frontend` folder, set `VITE_API_URL` to your Render backend URL, build command `npm run build`, output directory `dist`.
- **Backend (Render):** Connect the `backend` folder, set `MONGODB_URI` and `DB_NAME`, start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

## API Summary

| Method | Path              | Description                    |
|--------|-------------------|--------------------------------|
| GET    | `/health`         | Health check                   |
| POST   | `/discover`       | Nearby providers (geo + filters) |
| GET    | `/providers/{id}` | Single provider detail         |
| GET    | `/service-types`  | List service types for filters |

## Provider document shape (MongoDB)

- `name`, `service_type`, `description`, `address`, `phone`
- `location`: GeoJSON `{ type: "Point", coordinates: [lng, lat] }`
- `community_photos_count`, `confirmations_count`
- `photo_urls`: array of URLs

Trust score and badge are computed in the API from photos and confirmations; no need to store them in the document.
