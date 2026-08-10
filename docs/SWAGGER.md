# Swagger / OpenAPI documentation

Interactive API docs run on each microservice. Use them for exploration and contract checks. For end-to-end demos (browser or Postman), prefer the **API Gateway** with a JWT.

Backends persist to **MongoDB** (database-per-service). See [DATA.md](DATA.md).

## Swagger UI URLs

| Service | Swagger UI | OpenAPI JSON |
|---------|------------|--------------|
| User (Member 1) | http://localhost:8081/swagger-ui.html | http://localhost:8081/v3/api-docs |
| Book (Member 2) | http://localhost:8082/swagger-ui.html | http://localhost:8082/v3/api-docs |
| Borrow (Member 3) | http://localhost:8083/swagger-ui.html | http://localhost:8083/v3/api-docs |
| Notification (Member 3) | http://localhost:8084/swagger-ui.html | http://localhost:8084/v3/api-docs |

Gateway itself is not a Swagger host — call APIs at `http://localhost:8080/...`.

## Authorize correctly (API key ≠ JWT)

On Swagger **Authorize**:

1. Enter **`X-API-Key`** = value of `SLMS_API_KEY` from `.env`
2. Default local value: `change-me-slms-api-key`
3. Do **not** paste a login JWT into `X-API-Key` (that returns `401 Missing or invalid API key`)

| Context | Header | Value |
|---------|--------|--------|
| Swagger / direct `:8081`–`:8084` | `X-API-Key` | `SLMS_API_KEY` |
| Postman / UI via gateway `:8080` | `Authorization: Bearer …` | Application JWT; gateway injects API key |

## How to try an endpoint in Swagger

1. Start stack: `docker compose up --build`
2. Open the service Swagger URL above
3. Click **Authorize** → paste API key → Authorize
4. Expand an operation → Try it out → Execute

Multipart register (`POST /auth/register`) is awkward in Swagger; use the UI at http://localhost:5173/register or Postman **Body → form-data**.

## Endpoint references by member

| Doc | Scope |
|-----|--------|
| [MEMBER_1.md](MEMBER_1.md) | Auth, users, shelves, gateway |
| [MEMBER_2.md](MEMBER_2.md) | Books, categories, copies, QR |
| [MEMBER_3.md](MEMBER_3.md) | Borrow, return, reservations, notifications |
| [DATA.md](DATA.md) | MongoDB databases, collections, IDs |

## Tips

- Health/docs often bypass API key: `/actuator/health`, `/v3/api-docs`, `/swagger-ui/**`
- Internal paths (`/internal/...`) are for service-to-service calls; skip them in lecture demos
- After changing `SLMS_API_KEY` in `.env`, restart services so Authorize stays in sync
