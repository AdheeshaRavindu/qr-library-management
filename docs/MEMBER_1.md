# Member 1 — Auth, Users, Shelves & API Gateway

**Ownership:** `user-service`, `api-gateway` (JWT validation, CORS, Redis rate limit, API key injection)

| Item | Value |
|------|--------|
| User service port | `8081` |
| Gateway port | `8080` |
| Database | `users_db` (MongoDB) |
| Swagger | http://localhost:8081/swagger-ui.html — see [SWAGGER.md](SWAGGER.md) |

Prefer all client calls via the gateway: `http://localhost:8080` with `Authorization: Bearer <JWT>`.

## Persistence

- Store: **MongoDB** database `users_db` (Spring Data MongoDB)
- Collections: `users`, `shelves` (+ `counters` for Long IDs)
- Env: `MONGODB_URI` (Compose: `mongodb://user-mongo:27017/users_db`; host `localhost:27017`)
- Details: [DATA.md](DATA.md)

---

## Gateway responsibilities

- Validate JWT on `/api/**` (does **not** verify Google tokens)
- CORS for `http://localhost:5173`
- Redis `RequestRateLimiter` (HTTP 429 when exceeded)
- Inject `X-API-Key` and `X-User-Id` / `X-User-Email` / `X-User-Role` to downstream services

Auth paths under `/auth/**` are public (no Bearer required).

---

## Auth — `/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | None | Multipart student registration + payment slip |
| POST | `/auth/login` | None | Email/password → JWT (approved students) |
| POST | `/auth/google` | None | Google ID token → JWT (librarian when email matches `LIBRARIAN_EMAIL`) |

### `POST /auth/register` (multipart/form-data)

| Field | Type | Notes |
|-------|------|--------|
| `email` | text | Required |
| `password` | text | Required |
| `fullName` | text | Required |
| `age` | text/number | Required |
| `school` | text | Required |
| `paymentSlip` | file | Required; JPEG, PNG, or PDF; max 5MB |

Account is created as `PENDING`. Librarian must approve before login.

### `POST /auth/login` (JSON)

```json
{ "email": "student@example.com", "password": "password123" }
```

### `POST /auth/google` (JSON)

```json
{ "idToken": "<Google ID token>" }
```

---

## Users — `/api/users`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users` | List users (optional `role`, `approvalStatus`, `page`, `size`) |
| GET | `/api/users/{id}` | Get user by id |
| POST | `/api/users` | Create user |
| PUT | `/api/users/{id}` | Update user |
| PATCH | `/api/users/{id}/approval` | Set approval `{ "status": "APPROVED" \| "REJECTED" \| "PENDING" }` |
| GET | `/api/users/{id}/payment-slip` | Download payment slip |
| DELETE | `/api/users/{id}` | Delete user |

### Create / update user body (JSON)

```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "phone": "0770000000",
  "role": "STUDENT"
}
```

(`googleId` optional.)

---

## Shelves — `/api/shelves`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/shelves` | List shelves |
| GET | `/api/shelves/{id}` | Get shelf |
| POST | `/api/shelves` | Create shelf |
| PUT | `/api/shelves/{id}` | Update shelf |
| DELETE | `/api/shelves/{id}` | Delete shelf |

### Create / update shelf body (JSON)

```json
{
  "code": "A1",
  "floor": 1,
  "section": "CS",
  "capacity": 50,
  "description": "Computer Science"
}
```

---

## Internal (service-to-service only)

Not for browser / Postman via gateway UI flows.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/internal/users/{id}` | User lookup for borrow/notification clients (`X-API-Key` required) |

---

## Related frontend

- Login / register
- Librarian: users (approve), shelves

## See also

- [user-service/README.md](../user-service/README.md)
- [MEMBER_2.md](MEMBER_2.md) · [MEMBER_3.md](MEMBER_3.md) · [SWAGGER.md](SWAGGER.md) · [DATA.md](DATA.md)
