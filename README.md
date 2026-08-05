# Smart Library Management System (SLMS)

Microservices-based library management system with Google OAuth 2.0 login, JWT-secured API Gateway, per-service API key enforcement, Redis rate limiting, QR-based book copy tracking, borrow/reservation workflows, RabbitMQ notifications, and a React web UI.

## Architecture

```text
Browser (http://localhost:5173)
        |  Authorization: Bearer <JWT>
        v
API Gateway :8080  -- CORS (localhost:5173) -- Rate limit (Redis) -- inject X-API-Key
        |
        +-- user-service :8081      (users_db)
        +-- book-service :8082      (books_db)
        +-- borrow-service :8083    (borrow_db) --WebClient+API key--> user/book
        +-- notification-service :8084 (notification_db) <-- RabbitMQ events
```

| Service | Port | Responsibility |
|---|---|---|
| API Gateway | 8080 | Routing, OAuth/JWT validation, CORS, rate limiting, API key injection |
| User Service | 8081 | Google OAuth token verify, users, shelves, student registration |
| Book Service | 8082 | Titles, copies, categories, QR codes |
| Borrow Service | 8083 | Borrow, return, reservations, overdue |
| Notification Service | 8084 | Event-driven in-app notifications |
| Redis | 6379 | Gateway rate-limit counters |
| MySQL | 3306 | Four databases (`users_db`, `books_db`, `borrow_db`, `notification_db`) |
| RabbitMQ | 25672→5672 / 15672 | Borrow/return/reservation events (host AMQP: 25672) |
| React Frontend | 5173 | Student + librarian UI |

## Prerequisites

- Docker & Docker Compose (recommended)
- Google OAuth Client ID (Web application)
- Optional for local JARs: Java 21, Maven 3.9+, Node.js 20+, MySQL, RabbitMQ, Redis

## Quick Start (Docker)

1. Copy environment template:

```bash
cp .env.example .env
```

2. Set at least:
   - `GOOGLE_CLIENT_ID`
   - `LIBRARIAN_EMAIL` (optional)
   - `SLMS_API_KEY` (shared microservice key)
   - `JWT_SECRET` (min 32 characters)

3. Start the full stack:

```bash
docker compose up --build
```

4. Open:
   - **UI:** http://localhost:5173  
   - **API Gateway:** http://localhost:8080  
   - **RabbitMQ UI:** http://localhost:15672 (`guest` / `guest`)

After changing `GOOGLE_CLIENT_ID`, rebuild the frontend image:

```bash
docker compose up --build frontend
```

## OAuth 2.0 Authentication

1. Frontend uses Google Identity Services (OAuth 2.0) to obtain a Google **ID token**.
2. Client calls `POST /auth/google` on the gateway with `{ "idToken": "..." }`.
3. User service verifies the token against `GOOGLE_CLIENT_ID`, creates/updates the user, and issues an application **JWT**.
4. Client sends `Authorization: Bearer <jwt>` on all `/api/**` requests through the gateway.
5. Gateway validates the JWT and forwards `X-User-Id` / `X-User-Email` / `X-User-Role` plus the shared `X-API-Key` to microservices.

Students may also use email/password registration + librarian approval (`POST /auth/register`, `POST /auth/login`).

First Google/dev user matching `LIBRARIAN_EMAIL` receives the `LIBRARIAN` role.

## API Key Security

Every microservice rejects requests without a valid API key (except health and Swagger UI assets).

| Context | Header |
|---|---|
| Via API Gateway (browser / Postman) | Gateway injects `X-API-Key` automatically; client only needs JWT |
| Direct call to `:8081`–`:8084` or Swagger "Authorize" | `X-API-Key: <SLMS_API_KEY from .env>` |

Default demo key (override in `.env`):

```text
X-API-Key: change-me-slms-api-key
```

Inter-service WebClients (borrow → user/book, notification → user) also send this header.

## Rate Limiting

Gateway uses Spring Cloud Gateway `RequestRateLimiter` backed by Redis, keyed by client IP.

Defaults (override via `.env`):

- `RATE_LIMIT_REPLENISH=20` (tokens per second)
- `RATE_LIMIT_BURST=40`

Exceeding the limit returns **HTTP 429**.

## CORS

Gateway CORS allows origin `http://localhost:5173` only (the Dockerized UI).

## Test Credentials

| Account | How to login |
|---|---|
| Librarian | Google account matching `LIBRARIAN_EMAIL` |
| Test Student One | Email `student1@test.local` / password `password123` |
| Test Student Two | Email `student2@test.local` / password `password123` |
| Dev login (if enabled) | `POST /auth/dev-login` with `{ "email": "student1@test.local" }` |

## Swagger / OpenAPI

Interactive docs (use **Authorize** → enter `X-API-Key`):

| Service | Swagger UI |
|---|---|
| User | http://localhost:8081/swagger-ui.html |
| Book | http://localhost:8082/swagger-ui.html |
| Borrow | http://localhost:8083/swagger-ui.html |
| Notification | http://localhost:8084/swagger-ui.html |

OpenAPI JSON: `http://localhost:808x/v3/api-docs`

## Frontend (React) — local development

For UI HMR while Docker runs the API:

```bash
cd frontend
cp .env.example .env
# Set VITE_GOOGLE_CLIENT_ID to the same Client ID as the backend
npm install
npm run dev
```

In [Google Cloud Console](https://console.cloud.google.com/) → Credentials → OAuth Web client:

- **Authorized JavaScript origins:** `http://localhost:5173`
- **Authorized redirect URIs:** `http://localhost:5173` (if required)

### Frontend routes

| Role | Routes |
|---|---|
| Student | Dashboard, search, book detail/reserve, borrowed, reservations, notifications, profile |
| Librarian | Dashboard, books/copies + QR, categories, shelves, scan borrow, scan return, reservations, overdue, users |

## Local Development (without Docker)

1. Start MySQL, RabbitMQ, and Redis locally.
2. Run MySQL init script: `docker/mysql/init.sql`
3. Export `SLMS_API_KEY`, `JWT_SECRET`, `REDIS_HOST`, etc.
4. Build: `mvn clean package -DskipTests`
5. Start each JAR (user, book, borrow, notification, api-gateway).

## Demo Flow (via Gateway)

1. Login → JWT  
2. `POST /api/categories`  
3. `POST /api/books`  
4. `POST /api/books/{titleId}/copies`  
5. `GET /api/copies/scan/{qrToken}` (token from copy create / QR label; unknown token → 404)  
6. `POST /api/borrow`  
7. `POST /api/reservations`  
8. `POST /api/return`  
9. `GET /api/notifications?userId=`

## Book copies, stock, and internal APIs

### Search filters

`GET /api/books` (alias `/api/books/search`) accepts `title`, `author`, `isbn`, `categoryId`, `language`, plus Spring `page` / `size` / `sort` (default size 10, sort `title` ASC).

- **title / author:** case-insensitive contains (`LIKE %…%`)
- **isbn:** exact match
- **language:** exact match, ignore case

Each title in the response includes **`availableCopies`** (count with status `AVAILABLE`) and **`totalCopies`** (all physical copies). That is the stock view — no separate stock endpoint.

### Copy statuses

`AVAILABLE` | `BORROWED` | `RESERVED` | `LOST`. New copies default to `AVAILABLE`.

Borrow-service owns the happy-path transitions via the internal API below (`AVAILABLE → BORROWED` on borrow, `→ AVAILABLE` on return). Book-service `PATCH` status endpoints set the requested status without additional transition guards.

### Hard delete

`DELETE /api/copies/{copyId}` **permanently removes** the copy row. Delete is rejected if status is `BORROWED` (return the copy first). There is no soft-delete.

### Scan and QR labels

- `GET /api/copies/scan/{qrToken}` — lookup by QR token; not found → 404.
- `GET /api/copies/{copyId}/qr` — PNG label (title, author, copy code, shelf code, QR). The QR encodes the **token string only**.

### Internal API (service-to-service)

Used by **borrow-service** with shared `X-API-Key` (not intended for browser clients). Gateway may not expose these; prefer direct book-service calls from other services.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/internal/copies/{copyId}` | Load copy before borrow (must be `AVAILABLE`) |
| `PATCH` | `/internal/copies/{copyId}/status` | Body `{ "status": "BORROWED" \| "AVAILABLE" \| … }` |

## Project Structure

```
├── api-gateway/
├── book-service/
├── borrow-service/
├── common-library/
├── notification-service/
├── user-service/
├── frontend/
├── docs/
├── docker/
├── docker-compose.yml
└── .env.example
```

## Environment Variables

See [.env.example](.env.example). Important keys: `JWT_SECRET`, `SLMS_API_KEY`, `GOOGLE_CLIENT_ID`, `LIBRARIAN_EMAIL`, `RATE_LIMIT_REPLENISH`, `RATE_LIMIT_BURST`.

## Report outline

See [docs/REPORT_OUTLINE.md](docs/REPORT_OUTLINE.md) for the coursework report structure and contribution matrix.

## Notes

- Each microservice owns its own MySQL database schema.
- QR codes identify **physical copies** (`BookCopy`), not catalog titles.
- Borrow/reservation events are published to RabbitMQ and consumed by the notification service.
- Prefer calling APIs through the gateway (`:8080`); direct service ports require `X-API-Key`.
