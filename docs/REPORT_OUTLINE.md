# SLMS Group Project Report Outline

Use this outline to produce the coursework PDF. Fill in names, screenshots, and diagrams.

## 1. System Architecture & Design

- Component diagram: frontend → API Gateway → user / book / borrow / notification services
- Infrastructure: MySQL (4 DBs), RabbitMQ, Redis (rate limiting), Docker Compose
- Inter-service communication:
  - Sync: borrow/notification WebClient calls with `X-API-Key`
  - Async: RabbitMQ events (`BookBorrowed`, `BookReturned`, `ReservationCreated`, etc.)
- Gateway design: JWT validation, CORS (`http://localhost:5173`), Redis `RequestRateLimiter`, API key injection

## 2. Service Breakdown

### 2.1 User & Auth Service (Member 1)

- Endpoints: `/auth/register`, `/auth/login`, `/auth/google`, `/api/users`, `/api/shelves`, approval + payment slip
- DB: `users_db`
- API Key: `ApiKeyAuthFilter` via shared `common-library`

### 2.2 Book Service (Member 2)

- Endpoints: `/api/books`, `/api/categories`, `/api/copies`, QR scan/label
- DB: `books_db`
- API Key: same shared filter

### 2.3 Borrow Service (Member 3 — primary)

- Endpoints (examples):
  - `POST /api/borrow`
  - `POST /api/return`
  - `GET /api/borrow/history`
  - `GET /api/borrow/current`
  - `GET /api/borrow/overdue`
  - `GET /api/borrow/records`
  - `GET /api/borrow/user-stats`
  - `POST/GET/DELETE /api/reservations`
- DB: `borrow_db`
- Clients: `UserServiceClient`, `BookServiceClient` (send `X-API-Key`)
- Publishes domain events to RabbitMQ

### 2.4 Notification Service (Member 3 — supporting / event consumer)

- Endpoints: `GET /api/notifications`, `PATCH /api/notifications/{id}/read`
- DB: `notification_db`
- Consumes borrow/return/reservation events; optional librarian fan-out via user-service

## 3. Security & Infrastructure

### OAuth 2.0

- Google Identity (OAuth 2.0) ID token → `POST /auth/google` → application JWT
- Gateway enforces Bearer JWT on `/api/**`

### API Key

- Header: `X-API-Key`
- Env: `SLMS_API_KEY`
- Enforced on each microservice; gateway injects key for proxied traffic
- Direct port access without key → `401`

### Rate Limiting

- Spring Cloud Gateway + Redis
- Per-IP token bucket (`RATE_LIMIT_REPLENISH` / `RATE_LIMIT_BURST`)
- Over limit → `429`

### CORS

- Allowed origin: `http://localhost:5173`

### Docker

- Root `docker-compose.yml` starts MySQL, RabbitMQ, Redis, four services, gateway, frontend

## 4. Client Integration

- React SPA at http://localhost:5173
- Screenshots to include:
  - Login (Google + student)
  - Librarian: books/QR, scan borrow/return, overdue, reservations, users
  - Student: search, reserve, borrowed, notifications
- Note: client talks only to gateway (`VITE_API_BASE_URL=http://localhost:8080`)

## 5. API Documentation

- Swagger UI URLs (see README)
- Demonstrate Authorize with `X-API-Key` in screenshots

## 6. Individual Contribution Matrix

| Student | Role | Microservice | Key responsibilities |
|---|---|---|---|
| _Name_ | Member 1 / Gateway lead | user-service + gateway | OAuth/JWT, CORS, rate limit, users/shelves |
| _Name_ | Member 2 | book-service | Catalog, copies, QR |
| _Your name_ | Member 3 | borrow-service (+ notification-service) | Circulation, reservations, overdue, RabbitMQ notifications, API key wiring on these services |

## 7. Appendix

- `.env.example` variables
- How to run: `docker compose up --build`
- Login: librarian Google (`LIBRARIAN_EMAIL`); students register then email/password after approval
