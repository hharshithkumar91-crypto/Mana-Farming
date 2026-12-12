# Mana Farming — Backend (Express + MongoDB + JWT)

REST API for the Mana Farming agricultural marketplace and farming assistant (`Node.js` + `Express` + `Mongoose`).

## Folder Structure
- `src/config/env.js` — Startup validation for `MONGODB_URI`, `JWT_SECRET` (min 32 chars), and CORS origins.
- `src/middleware/` — JWT verification (`auth.js`), RBAC (`roles.js`), correlation IDs (`requestId.js`).
- `src/models/` — `User`, `Product`, `Order`, `Conversation`, `Message`.
- `src/controllers/` & `src/routes/` — Versioned `/v1/*` handlers and explicit validation.
- `src/app.js` / `src/server.js` — Express app builder (separated for isolated testing) and MongoDB lifecycle bootstrap.
- `test/` — Node built-in test runner suite (`node --test`).

## Quick Start (Local)
```bash
cd backend
npm install
cp .env.example .env   # supply local/Atlas MONGODB_URI and 32+ char JWT_SECRET
npm test               # run unit & HTTP middleware tests
npm run dev            # start API on PORT (default 5000)
```

## Endpoints (`/v1`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | Public | API + MongoDB readiness (`200` connected, `503` disconnected) |
| POST | `/v1/auth/register` | Public | Register (`farmer`, `buyer`, or `seller`) |
| POST | `/v1/auth/login` | Public | Sign in with phone + password |
| GET | `/v1/auth/me` | Bearer | Current authenticated user profile |
| GET | `/v1/products` | Public | Paginated active catalog (`page`, `limit <= 120`, filters) |
| GET | `/v1/products/mine` | Bearer | Seller's own listings |
| POST | `/v1/products` | Bearer | Create product listing |
| PATCH | `/v1/products/:id` | Owner | Update own listing |
| DELETE | `/v1/products/:id` | Owner | Delete own listing |
| POST | `/v1/orders` | Bearer | Create order (server-computed total & atomic stock check) |
| GET | `/v1/orders` | Bearer | Order history for `req.user.id` |
| GET/POST | `/v1/messages/*` | Bearer | Private participant-verified conversations |
| GET | `/v1/advisor` | Public | Rule-based crop recommendations by soil & season |
| POST | `/v1/ai` | Public | Rule-based EN/TE farming Q&A (`mode: "rule_based_guidance"`) |
| GET | `/v1/schemes` | Public | Reference list of central agricultural schemes |
| GET | `/v1/prices` | Public | Returns `503` until live mandi provider is configured |
| POST | `/v1/scan` | Bearer | Validates leaf image upload (`<= 5 MB`); returns `503` until ML model is configured |

See [`../docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md) for Render and MongoDB Atlas instructions.
