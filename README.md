<div align="center">

<img src="frontend/public/header_img.jpg" alt="EatSure — freshly prepared food, delivered hot" width="100%" />

# 🍽️ EatSure — Food Delivered Hot

**A full-stack food-delivery platform with a customer storefront, a secured admin panel,
Razorpay payments, a server-validated coupon system, and real-time order tracking & support chat.**

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-flat&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-flat&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express%204-339933?style=for-the-flat&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-flat&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-real--time-010101?style=for-the-flat&logo=socketdotio&logoColor=white)
![Razorpay](https://img.shields.io/badge/Payments-Razorpay-0F52BA?style=for-the-flat&logo=razorpay&logoColor=white)

</div>

---

## 📸 Screenshots

| Storefront | Admin Panel |
|---|---|
| <img src="docs/screenshots/home.png" alt="EatSure storefront" width="100%" /> | <img src="docs/screenshots/admin-orders.png" alt="EatSure admin orders" width="100%" /> |

## ✨ Features

**Customer storefront**
- Browse by category, search & sort the live menu; gallery of dish photography
- Cart with **server-validated coupons** (list, apply/remove, instant discount feedback)
- Checkout with Razorpay — totals are **recomputed on the server** from DB prices
- **Live order tracking** — status changes in admin appear instantly, no refresh
- Support chat with an auto-reply bot for order/address questions + human handoff

**Admin panel** *(login-protected)*
- Add/list/delete dishes with an in-app **photo cropper** (drag + zoom, exact framing)
- Orders inbox with live new-order alerts and one-click status progression
- **Coupon manager** — create/edit/deactivate codes with usage statistics
- Gallery & storefront-banner management (with cropping), support-chat replies

**Platform**
- Real-time everything via Socket.IO: order status, menu/cart/banner changes, chat
- Mobile-first responsive UI at every width, animated delivery scene on the home page
- Hardened API: JWT auth with rotation/revocation, role-based admin access, rate limiting, secure uploads, security headers, zero known audit vulnerabilities

## 🧱 Tech stack

| Layer | Tech |
|---|---|
| Storefront / Admin | React 18 · Vite 8 · React Router 7 · Socket.IO client |
| Backend | Node.js · Express 4 · Mongoose 9 · compression |
| Database | MongoDB Atlas |
| Real-time | Socket.IO (authenticated, role-scoped rooms) |
| Payments | Razorpay (order create + signature verify + webhook) |

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Client
        SF[Storefront<br/>React :5174]
        AP[Admin Panel<br/>React :5173]
    end
    API[Express API + Socket.IO<br/>:4000]
    DB[(MongoDB<br/>users · foods · orders<br/>coupons · chats · gallery)]
    RP[Razorpay<br/>checkout + webhooks]
    SF -->|JWT REST| API
    AP -->|Admin JWT REST| API
    SF <-->|authenticated sockets| API
    AP <-->|authenticated sockets| API
    API --> DB
    API -->|server-priced orders| RP
    RP -->|signed webhooks| API
```

## 🚀 Quick start

> **Prerequisites:** Node.js 18+, a MongoDB Atlas cluster (or local MongoDB) URI.
> Three terminals — ports are pinned, so start order doesn't matter.

**1 · Backend**
```bash
cd backend
npm install
cp .env.example .env   # fill in the values below
npm run server         # http://localhost:4000
```

**2 · Storefront**
```bash
cd frontend
npm install
npm run dev            # http://localhost:5174
```

**3 · Admin panel**
```bash
cd admin
npm install
npm run dev            # http://localhost:5173
```

**Seed the launch coupons** (idempotent, safe to re-run):
```bash
cd backend && npm run seed:coupons
```

### Environment variables (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Long random secret for signing auth tokens |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | ✅ | Razorpay keys (test keys work locally) |
| `RAZORPAY_WEBHOOK_SECRET` | ✅ | Secret configured in the Razorpay dashboard webhook |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | ✅ | Admin bootstrap credentials (no default admin exists) |
| `CORS_ORIGINS` | Optional | Comma-separated allowed origins (defaults to local dev URLs) |
| `PORT` / `NODE_ENV` | Optional | Defaults `4000` / `development` (set `production` for HSTS) |

> ⚠️ `.env` files are git-ignored and must never be committed. Rotate any
> credential that was ever shared before deploying publicly.

## 🎟️ Coupons

Server-validated at apply time *and* again at order placement; usage is recorded
only when payment succeeds (duplicate webhooks/verifies are idempotent).

| Code | Discount | Min. order | Cap |
|---|---|---:|---:|
| `WELCOME10` | 10% | ₹199 | ₹50 |
| `EATSURE20` | 20% | ₹399 | ₹100 |
| `SAVE50` | ₹50 off | ₹249 | ₹50 |
| `FIRSTORDER` | 15% (first order only) | ₹299 | ₹75 |
| `FLAT100` | ₹100 off | ₹599 | ₹100 |
| `WEEKEND15` | 15% | ₹349 | ₹100 |
| `FREESHIP` | Free delivery | ₹149 | — |

Admins manage codes, expiry, limits and usage stats in **Admin → Coupons**.

## 🔌 API overview

| Endpoint | Auth | Description |
|---|---|---|
| `POST /api/user/register` · `/login` · `/refresh` · `/logout` | public / JWT | Customer auth (rotating refresh tokens, revocation on logout) |
| `POST /api/admin/login` | public (rate-limited) | Admin login (env credentials → role-scoped JWT) |
| `GET /api/food/list` · `GET /api/gallery/list` · `GET /api/settings/banner` | public | Menu, gallery photos, current banner |
| `POST /api/cart/add` · `/remove` · `/get` | customer | Cart synced across devices in real time |
| `POST /api/coupon/validate` | customer | Server-side coupon eligibility + discount |
| `GET /api/coupon/list` · admin CRUD under `/api/coupon/admin/*` | public / **admin** | Coupon catalogue / management |
| `POST /api/order/place` | customer | Server-priced order (ignores client amounts) |
| `POST /api/order/verify` | customer (owner) | Razorpay signature verification |
| `POST /api/order/webhook/payments` | Razorpay signature | Payment captured/failed events |
| `GET /api/order/list` · `POST /api/order/status` | **admin** | Orders inbox (paginated) + status updates |
| `POST /api/order/userorders` · `/api/user/profile` | customer | Own orders / profile — always token-scoped |
| `POST /api/chat/history` · socket `chat:message` | customer/guest-session | Support chat (guests isolated per session) |
| `GET /api/chat/conversations` · `/:userId` · socket `chat:admin` | **admin** | Support inbox |
| `POST /api/contact/message` · `/subscribe` | public (rate-limited) | Contact form + newsletter |

## 🔐 Security highlights

- Role-based access enforced **server-side** on every admin endpoint and socket room
- JWTs with expiry, refresh-token rotation (hashed at rest) and token-version revocation
- bcrypt passwords, generic auth errors, rate limiting on auth/upload/contact routes
- Uploads restricted to real JPEG/PNG/WebP (MIME + magic bytes, 5 MB cap, random filenames)
- Helmet-style security headers (CSP, nosniff, frame denial, referrer policy, HSTS in prod),
  origin-allowlisted CORS, `X-Powered-By` removed, centralized error handling
- No secrets in either frontend bundle; `.env` untracked

## 🧪 Testing & quality

```bash
cd backend && npm test        # coupon-engine unit tests (node:test)
cd frontend && npm run lint   # ESLint — clean
cd admin && npm run lint      # ESLint — clean
npm run build                 # in frontend/ and admin/ — production builds
```

Regression coverage includes: auth flows, admin/customer authorization boundaries,
coupon eligibility & caps, price-tamper resistance, payment signature + webhook
idempotency, socket impersonation/isolation, upload abuse, and responsive layouts
at 360px–desktop widths.

## 🗂️ Project structure

```
food-delivery/
├── frontend/   # customer storefront        (Vite, pinned :5174)
├── admin/      # admin panel                (Vite, pinned :5173)
├── docs/
│   └── screenshots/                         # README captures
└── backend/    # API + Socket.IO server     (Express, :4000)
    ├── controllers/  models/  routes/  middleware/
    ├── socket.js     # authenticated real-time events + chat bot
    ├── scripts/      # coupon seeding
    ├── tests/        # coupon engine unit tests
    └── uploads/      # uploaded images (git-ignored runtime files)
```

## 👥 Local test accounts

> Local development only — these credentials live in the private, git-ignored
> `user.txt` / `backend/.env` files, never in version control.

| Role | Email | Password |
|---|---|---|
| Admin | set via `ADMIN_EMAIL` in `backend/.env` | set via `ADMIN_PASSWORD` in `backend/.env` |
| Customer (Akash) | `user@example.com` | see private `user.txt` |
| Customer (Radhika) | `radhika@gmail.com` | see private `user.txt` |

Security-audit test accounts (`sec-test-…@example.com`, `refresh-debug-…@example.com`)
were created during hardening verification and are safe to delete from MongoDB.

## 📝 Notes

- Order timestamps use each order's `date` field.
- Uploaded images are stored in `backend/uploads/` and served at `/images` with long-lived immutable caching.
- Delivery fee is ₹59 (₹0 with `FREESHIP`); all totals are calculated server-side.
