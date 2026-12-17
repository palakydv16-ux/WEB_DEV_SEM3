# SÉVÉN Skincare — Luxury E-Commerce Experience

> *"Not to change you, but to cherish you."*

A full-stack portfolio showcase for **SÉVÉN Skincare**, built with **React + Vite** on the frontend and **Node.js + Express (+ optional MongoDB)** on the backend.

## Project Structure

- `assets/` — Original supplied reference assets (`logo.png`, `Moodboard.png`, `Luminous Beauty Amid Burgundy Blooms.png`, `SÉVÉN Skincare_ Burgundy Luxe Collection.png`) and clearly marked temporary placeholders in `assets/placeholders/`.
- `frontend/` — React + Vite storefront (cinematic Option B logo intro, Option C editorial collage homepage, Shop with filtering & sorting, Collections, Product Detail Pages, Account & Auth modal, Shopping Bag drawer, Simulated Demo Checkout, Story, Contact).
- `backend/` — Express.js API (`auth`, `products`, `cart`, `checkout/simulate`, `newsletter`, `contact`, `health`) with MongoDB (Mongoose) support and a transparent development JSON fallback (`backend/data/store.json`) when `MONGODB_URI` is not set.

## Backend Setup (`backend/`)

1. Copy environment template:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Edit `backend\.env` to set `JWT_SECRET` and (optionally) `MONGODB_URI`.
   - If `MONGODB_URI` is left blank, `/api/health` explicitly reports `storageMode: "fallback-json"` and `mongoConnected: false`, persisting data locally in `backend/data/store.json`.
3. Install & run:
   ```powershell
   cd backend
   npm install
   npm run dev
   ```
   API runs at `http://localhost:5000`.

## Frontend Setup (`frontend/`)

1. Install & run:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Storefront runs at `http://localhost:5173` (with `/api` proxied to `http://localhost:5000`).

2. Production build:
   ```powershell
   cd frontend
   npm run build
   ```
