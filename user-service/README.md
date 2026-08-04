# User & Auth Service

Horizon Library microservice responsible for authentication, user accounts, payment-slip registration, and shelf catalog metadata.

| Item | Value |
|------|--------|
| Port | `8081` |
| Database | `users_db` (MySQL) |
| Swagger UI | http://localhost:8081/swagger-ui.html |
| OpenAPI JSON | http://localhost:8081/v3/api-docs |
| API key header | `X-API-Key` |

## Responsibility split

| Concern | Owner |
|---------|--------|
| Student register / email login / Google ID-token verify / JWT **issuance** | **This service** |
| JWT **validation**, CORS, Redis rate limiting, inject `X-API-Key` + `X-User-*` headers | **API Gateway** (`:8080`) |
| Service-to-service user lookup | `GET /internal/users/{id}` (borrow / notification clients) |

```text
Browser → Gateway :8080 → User Service :8081 → users_db
                ↑
         Bearer JWT validated here
         X-API-Key injected here
```

## Endpoints

### Auth — `/auth`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Multipart student registration + payment slip |
| POST | `/auth/login` | Email/password → application JWT |
| POST | `/auth/google` | Google ID token → JWT (librarians) |
| POST | `/auth/dev-login` | Demo login when `DEV_LOGIN_ENABLED=true` |

### Users — `/api/users`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users` | List users (optional `role`, `approvalStatus`, paging) |
| GET | `/api/users/{id}` | Get user |
| POST | `/api/users` | Create user |
| PUT | `/api/users/{id}` | Update user |
| PATCH | `/api/users/{id}/approval` | Approve / reject registration |
| GET | `/api/users/{id}/payment-slip` | Download payment slip file |
| DELETE | `/api/users/{id}` | Delete user |

### Shelves — `/api/shelves`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/shelves` | List shelves |
| GET | `/api/shelves/{id}` | Get shelf |
| POST | `/api/shelves` | Create shelf |
| PUT | `/api/shelves/{id}` | Update shelf |
| DELETE | `/api/shelves/{id}` | Delete shelf |

### Internal — `/internal/users`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/internal/users/{id}` | Service-to-service user lookup (API key required; not routed via gateway UI paths) |

## API key security

Every protected endpoint requires:

```http
X-API-Key: <SLMS_API_KEY>
```

- Direct calls to `:8081` without a valid key receive **401**.
- Browser traffic goes through the gateway, which injects the key.
- Bypass (docs/health only): `/actuator/health`, `/actuator/info`, `/v3/api-docs`, `/swagger-ui/**`.

### Swagger Authorize

1. Open http://localhost:8081/swagger-ui.html
2. Click **Authorize**
3. Enter the same value as `SLMS_API_KEY` (default in local config: `change-me-slms-api-key`)
4. Call endpoints from the UI

## Soft role guard

Mutating `/api/users/**` and `/api/shelves/**` requests that include gateway header `X-User-Role` must be `LIBRARIAN`. If the header is **absent** (direct Swagger / internal tooling with API key only), the call is allowed so demos keep working.

## Environment variables

| Variable | Purpose |
|----------|---------|
| `SLMS_API_KEY` | Shared API key checked by this service |
| `JWT_SECRET` | HMAC secret for issuing JWTs (must match gateway) |
| `JWT_EXPIRATION_MS` | Token lifetime (default 86400000) |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |
| `LIBRARIAN_EMAIL` | Email that receives `LIBRARIAN` on first Google login |
| `DEV_LOGIN_ENABLED` | Enable `/auth/dev-login` demo accounts |
| `DB_HOST` / `DB_PORT` / `DB_USERNAME` / `DB_PASSWORD` | MySQL connection |
| `UPLOADS_DIR` | Payment slip storage directory |

## Run locally

With the stack via Docker Compose from the repo root:

```bash
docker compose up --build user-service
```

Or as a JAR (MySQL + shared env required):

```bash
mvn -pl user-service -am package -DskipTests
java -jar user-service/target/user-service-1.0.0-SNAPSHOT.jar
```

## Tests

```bash
mvn -pl user-service test
```

Includes MockMvc checks that missing `X-API-Key` returns 401 and that health / OpenAPI docs remain reachable without a key.
