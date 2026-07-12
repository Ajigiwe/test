# ShopDemo — Fullstack E-commerce Demo

A fullstack e-commerce demo built with **React (Vite)** + **Express**.

> **Database note:** This environment had no PostgreSQL available, so the backend
> uses a lightweight JSON-file store (`server/data/db.json`) behind the same API.
> The data layer in `server/src/db.js` can be swapped back to `pg` if you stand up
> a real PostgreSQL instance later.

Features:
- Product catalog (list + detail pages)
- Shopping cart (persisted in `localStorage`)
- Mock checkout that creates a real order (stored as JSON)
- Order confirmation page

## Project structure

```
websit/
├─ server/   Express API + JSON-file store (products, orders)
├─ client/   React (Vite) frontend
└─ package.json  root scripts (concurrently)
```

## Prerequisites

- Node.js 18+

## Setup

1. Install dependencies for both apps:
   ```bash
   npm run install:all
   ```

2. (Optional) Seed sample products — the store auto-seeds on first run, so this
   is only needed to reset:
   ```bash
   npm run seed
   ```

## Run (development)

Start both the API and the frontend together:
```bash
npm run dev
```
- Frontend: http://localhost:5173
- API: http://localhost:4000

The Vite dev server proxies `/api` requests to the Express server.
Data lives in `server/data/db.json`.

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/health` | Health check |
| GET    | `/api/products` | List products |
| GET    | `/api/products/:id` | Get one product |
| POST   | `/api/orders` | Create an order |
| GET    | `/api/orders` | List orders |
| GET    | `/api/orders/:id` | Get one order with items |

### Order payload
```json
{
  "customer_name": "Jane Doe",
  "customer_email": "jane@example.com",
  "items": [{ "product_id": 1, "quantity": 2 }]
}
```

## Build

```bash
npm run build
```
The frontend production build is emitted to `client/dist`.
