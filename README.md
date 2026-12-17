# SmartFit – Cross-Brand Shirt Size Converter

Organized full-stack React.js + Node.js application with separate folders for `frontend/`, `backend/`, and `docs/`.

## Folder Structure

- `frontend/` — React.js + Vite application (landing page, converter, brand charts, dashboard, authentication UI)
- `backend/` — Node.js + Express REST API (JWT auth, fit comparison engine, brand size data, JSON storage)
- `docs/` — API and architecture documentation

## Quick Start

### 1. Start the Backend
```powershell
cd backend
npm install
npm run dev
```
Runs at `http://localhost:5000`.

### 2. Start the Frontend
```powershell
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173` and proxies `/api` to `http://localhost:5000`.
