# Notification Service

SLMS microservice for in-app notifications. Consumes borrow / return / reservation events from RabbitMQ and exposes read APIs for the UI.

| Item | Value |
|------|--------|
| Port | `8084` |
| Database | `notification_db` (MySQL) |
| Swagger UI | http://localhost:8084/swagger-ui.html |
| OpenAPI JSON | http://localhost:8084/v3/api-docs |
| API key header | `X-API-Key` |

Prefer calling through the API Gateway (`http://localhost:8080`) with `Authorization: Bearer <JWT>`. Direct calls to `:8084` require `X-API-Key` (Swagger **Authorize** uses the API key, not a JWT).

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notifications?userId=` | List notifications for a user (`userId` required) |
| PATCH | `/api/notifications/{id}/read` | Mark a notification as read |

## Event flow

```text
borrow-service --(RabbitMQ)--> notification-service --> notification_db
                                      |
                                      +-- optional user-service lookup (X-API-Key)
```

Typical demo: `POST /api/borrow` or `POST /api/return`, then `GET /api/notifications?userId=`.

## Run locally

```bash
docker compose up --build notification-service
```

Or:

```bash
mvn -pl notification-service -am package -DskipTests
java -jar notification-service/target/notification-service-1.0.0-SNAPSHOT.jar
```
