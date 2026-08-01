# Smart Library Management System (SLMS)

Microservices-based library management system with Google OAuth login, JWT-secured APIs, QR-based book copy tracking, borrow/reservation workflows, RabbitMQ notifications, and a React web UI.

## Architecture

| Service | Port | Responsibility |
|---|---|---|
| API Gateway | 8080 | Routing, JWT validation |
| User Service | 8081 | Google OAuth, users, shelves |
| Book Service | 8082 | Titles, copies, categories, QR codes |
| Borrow Service | 8083 | Borrow, return, reservations |
| Notification Service | 8084 | Event-driven in-app notifications |
| React Frontend | 5173 | Student + librarian UI |

## Prerequisites

- Java 21
- Maven 3.9+
- Node.js 20+ (for frontend)
- Docker & Docker Compose (for full stack)
- Google OAuth Client ID (Web application)

## Quick Start (Docker)

1. Copy environment template:

```bash
cp .env.example .env
```

2. Set `GOOGLE_CLIENT_ID` and optionally `LIBRARIAN_EMAIL` in `.env`.

3. Start all services (backend + UI):

```bash
docker compose up --build
```

4. Open the app:
   - **UI:** http://localhost:5173  
   - **API Gateway:** http://localhost:8080  
   - **RabbitMQ UI:** http://localhost:15672 (guest/guest)

After changing `GOOGLE_CLIENT_ID` in `.env`, rebuild the frontend so Vite picks it up:

```bash
docker compose up --build frontend
```

## Frontend (React) — local development

For UI-only work with HMR, run Vite locally while Docker provides the API:

```bash
cd frontend
cp .env.example .env
# Set VITE_GOOGLE_CLIENT_ID to the same Client ID as the backend
npm install
npm run dev
```

Open http://localhost:5173

In [Google Cloud Console](https://console.cloud.google.com/) → Credentials → your OAuth Web client, add:

- **Authorized JavaScript origins:** `http://localhost:5173`
- **Authorized redirect URIs:** `http://localhost:5173` (if required)

Login with Google. The account matching `LIBRARIAN_EMAIL` becomes a librarian; others are students.

**Test student logins** (no Google, for demos): on the login page use:

| Account | Email |
|---|---|
| Test Student One | `student1@test.local` |
| Test Student Two | `student2@test.local` |

These are seeded automatically and available via `POST /auth/dev-login` when `DEV_LOGIN_ENABLED=true`.

### Frontend routes

| Role | Routes |
|---|---|
| Student | Dashboard, search, book detail/reserve, borrowed, reservations, notifications, profile |
| Librarian | Dashboard, books/copies + QR, categories, shelves, scan borrow, scan return, reservations, overdue |

## Local Development (without Docker)

1. Start MySQL and RabbitMQ locally.
2. Run MySQL init script: `docker/mysql/init.sql`
3. Build all modules:

```bash
mvn clean package -DskipTests
```

4. Start each service in separate terminals:

```bash
java -jar user-service/target/user-service-1.0.0-SNAPSHOT.jar
java -jar book-service/target/book-service-1.0.0-SNAPSHOT.jar
java -jar borrow-service/target/borrow-service-1.0.0-SNAPSHOT.jar
java -jar notification-service/target/notification-service-1.0.0-SNAPSHOT.jar
java -jar api-gateway/target/api-gateway-1.0.0-SNAPSHOT.jar
```

## Authentication Flow

1. Client obtains Google ID token from Google Sign-In.
2. `POST /auth/google` with body `{ "idToken": "<google-id-token>" }`
3. Receive application JWT in response.
4. Send `Authorization: Bearer <jwt>` on all `/api/**` requests via gateway.

First user matching `LIBRARIAN_EMAIL` gets `LIBRARIAN` role; others get `STUDENT`.

## Demo Flow

1. Login with Google → get JWT
2. Create category: `POST /api/categories`
3. Create book title: `POST /api/books`
4. Create physical copy: `POST /api/books/{titleId}/copies`
5. Scan QR: `GET /api/copies/scan/COPY-{id}`
6. Borrow: `POST /api/borrow` with `{ "copyId": 1, "userId": 2 }`
7. Reserve title: `POST /api/reservations` with `{ "titleId": 1, "userId": 3 }`
8. Return: `POST /api/return` with `{ "copyId": 1 }`
9. Check notifications: `GET /api/notifications?userId=3`

## Key API Endpoints

- `POST /auth/google` — Google login
- `GET/POST /api/users` — User management
- `GET/POST /api/shelves` — Shelf management
- `GET/POST /api/books` — Book title catalog
- `POST /api/books/{titleId}/copies` — Add physical copy + QR
- `GET /api/copies/scan/{qrToken}` — QR scan lookup
- `POST /api/borrow` — Borrow copy (supports `Idempotency-Key` header)
- `POST /api/return` — Return copy
- `POST /api/reservations` — Reserve title
- `GET /api/notifications?userId=` — User notifications

## Swagger

Each service exposes Swagger UI on its own port, e.g.:
- User: http://localhost:8081/swagger-ui.html
- Book: http://localhost:8082/swagger-ui.html

## Project Structure

```
├── api-gateway/
├── book-service/
├── borrow-service/
├── common-library/
├── notification-service/
├── user-service/
├── docker/
├── docker-compose.yml
└── .env.example
```

## Environment Variables

See [.env.example](.env.example) for all supported variables.

## Notes

- Each microservice owns its own MySQL database schema.
- QR codes identify **physical copies** (`BookCopy`), not catalog titles.
- Borrow/reservation events are published to RabbitMQ and consumed by the notification service.
