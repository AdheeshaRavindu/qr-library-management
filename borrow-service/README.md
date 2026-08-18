# Borrow Service

SLMS microservice for circulation: borrow, return, reservations, overdue, and borrow records. Publishes domain events to RabbitMQ for the notification service.

| Item | Value |
|------|--------|
| Port | `8083` |
| Persistence | Spring Data MongoDB → `borrow_db` |
| Swagger UI | http://localhost:8083/swagger-ui.html |
| OpenAPI JSON | http://localhost:8083/v3/api-docs |
| API key header | `X-API-Key` |

Prefer calling through the API Gateway (`http://localhost:8080`) with `Authorization: Bearer <JWT>`. Direct calls to `:8083` require `X-API-Key` (Swagger **Authorize** uses the API key, not a JWT).

## Environment

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | MongoDB connection (e.g. `mongodb://localhost:27019/borrow_db`; Compose sets `mongodb://borrow-mongo:27017/borrow_db`) |
| `SLMS_API_KEY` | Shared API key |
| `RABBITMQ_*` | Event publishing (host/port/user/password as in Compose / `.env`) |

See [docs/DATA.md](../docs/DATA.md) for collections and Long ID sequences.

## Endpoints

### Borrow / return

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/borrow` | Borrow a copy (`copyId`, `userId`); optional `Idempotency-Key` header |
| POST | `/api/return` | Return by `copyId` |
| GET | `/api/borrow/history?userId=` | Paged borrow history for a user |
| GET | `/api/borrow/records` | Circulation records (optional `userId`, `status`, `from`, `to`, paging) |
| GET | `/api/borrow/user-stats` | Per-user borrow statistics |
| GET | `/api/borrow/{id}` | Get one borrow record |
| GET | `/api/borrow/current?userId=` | Active loans for a user |
| GET | `/api/borrow/overdue` | Overdue loans |

### Reservations

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/reservations` | Create (`titleId`, `userId`) |
| GET | `/api/reservations` | List (optional `userId`) |
| GET | `/api/reservations/{id}` | Get one |
| DELETE | `/api/reservations/{id}` | Cancel |

## Dependencies

- Sync: `UserServiceClient` → `GET /internal/users/{id}`; `BookServiceClient` → `/internal/copies/{copyId}` (+ status PATCH) with `X-API-Key`
- Async: publishes borrow / return / reservation events to RabbitMQ

## Run locally

```bash
docker compose up --build borrow-service
```

Or:

```bash
mvn -pl borrow-service -am package -DskipTests
java -jar borrow-service/target/borrow-service-1.0.0-SNAPSHOT.jar
```
