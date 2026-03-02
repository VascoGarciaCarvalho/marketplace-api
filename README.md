# Sneaker Marketplace API

A peer-to-peer sneaker marketplace REST API built with Node.js, Express 5, Prisma, and TypeScript.

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express 5
- **ORM:** Prisma with SQLite
- **Auth:** JWT (jsonwebtoken) + bcrypt
- **Validation:** Zod
- **Docs:** Swagger UI (swagger-jsdoc + swagger-ui-express)
- **Security:** Helmet, CORS

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Environment

Copy the defaults from `.env` or create your own:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-here"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV=development
```

### Database setup

```bash
npm run db:migrate
```

### Run in development

```bash
npm run dev
```

The server starts at `http://localhost:3000`.
Swagger UI is available at `http://localhost:3000/api-docs`.

### Build for production

```bash
npm run build
node dist/index.js
```

## API Overview

All routes are prefixed with `/api`. Responses follow a consistent envelope:

```json
// Success
{ "success": true, "data": { ... } }

// Paginated
{ "success": true, "data": [...], "meta": { "total": 120, "page": 1, "pageSize": 20 } }

// Error
{ "success": false, "error": { "code": "LISTING_NOT_FOUND", "message": "...", "details": {} } }
```

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register a new user |
| POST | `/api/auth/login` | — | Login and receive a JWT |

### Users

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/users/:id` | ✓ | Get user profile |
| PUT | `/api/users/:id` | ✓ owner | Update profile |

### Sneakers

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/sneakers` | — | List sneakers (`?brand=`, `?model=`) |
| GET | `/api/sneakers/:id` | — | Get a sneaker |
| POST | `/api/sneakers` | ✓ ADMIN | Create a sneaker |
| PUT | `/api/sneakers/:id` | ✓ ADMIN | Update a sneaker |
| DELETE | `/api/sneakers/:id` | ✓ ADMIN | Delete a sneaker |

### Listings

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/listings` | — | List active listings (see filters below) |
| GET | `/api/listings/:id` | — | Get a listing |
| POST | `/api/listings` | ✓ SELLER | Create a listing |
| PUT | `/api/listings/:id` | ✓ owner | Update a listing |
| DELETE | `/api/listings/:id` | ✓ owner | Soft-cancel a listing |

**Listing filters:** `brand`, `condition` (`NEW`/`LIKE_NEW`/`USED`), `size`, `minPrice`, `maxPrice`, `page`, `pageSize`

### Orders

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/orders` | ✓ | Get my orders (scoped by role) |
| GET | `/api/orders/:id` | ✓ | Get a single order |
| POST | `/api/orders` | ✓ BUYER | Buy a listing |
| PUT | `/api/orders/:id/status` | ✓ | Advance order status |

## Roles

| Role | Capabilities |
|------|-------------|
| `BUYER` | Browse listings, purchase, manage own orders |
| `SELLER` | Everything a buyer can do, plus create and manage listings |
| `ADMIN` | Full access including sneaker catalog management |

Set the role during registration via the `role` field.

## Order Status Machine

```
PENDING → CONFIRMED → SHIPPED → DELIVERED
    ↓          ↓
 CANCELLED  CANCELLED
```

| Transition | Who can trigger |
|------------|----------------|
| PENDING → CONFIRMED | Seller, Admin |
| CONFIRMED → SHIPPED | Seller, Admin |
| SHIPPED → DELIVERED | Buyer, Admin |
| Any → CANCELLED | Buyer (pre-SHIPPED), Admin |

## Data Models

### User
| Field | Type | Notes |
|-------|------|-------|
| id | String | cuid |
| email | String | unique |
| name | String | |
| role | String | BUYER / SELLER / ADMIN |

### Sneaker
| Field | Type | Notes |
|-------|------|-------|
| id | String | cuid |
| brand | String | |
| model | String | |
| colorway | String | |
| sku | String | unique |
| imageUrl | String? | optional |

### Listing
| Field | Type | Notes |
|-------|------|-------|
| id | String | cuid |
| sneakerId | String | FK → Sneaker |
| sellerId | String | FK → User |
| price | Float | |
| size | Float | |
| condition | String | NEW / LIKE_NEW / USED |
| status | String | ACTIVE / SOLD / CANCELLED |
| description | String? | optional |

### Order
| Field | Type | Notes |
|-------|------|-------|
| id | String | cuid |
| listingId | String | unique — prevents double-purchase |
| buyerId | String | FK → User |
| status | String | PENDING / CONFIRMED / SHIPPED / DELIVERED / CANCELLED |
| totalPrice | Float | snapshot of listing price at purchase time |

## NPM Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run db:migrate` | Create and apply a new Prisma migration |
| `npm run db:studio` | Open Prisma Studio (database GUI) |
