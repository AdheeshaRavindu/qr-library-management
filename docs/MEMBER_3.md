# Member 3 — Borrow, Reservations & Notifications

**Ownership:** `borrow-service`, `notification-service`

| Item | Value |
|------|--------|
| Borrow service | `:8083` / DB `borrow_db` (MongoDB) |
| Notification service | `:8084` / DB `notification_db` (MongoDB) |
| Swagger | http://localhost:8083/swagger-ui.html · http://localhost:8084/swagger-ui.html — see [SWAGGER.md](SWAGGER.md) |

Prefer gateway: `http://localhost:8080` with `Authorization: Bearer <JWT>`.

Events: borrow-service publishes to RabbitMQ; notification-service consumes and stores in-app notifications in MongoDB.

## Persistence

| Service | MongoDB database | Collections |
|---------|------------------|-------------|
| borrow-service | `borrow_db` | `borrow_records`, `reservations`, `counters` |
| notification-service | `notification_db` | `notifications`, `counters` |

- Spring Data MongoDB; env `MONGODB_URI` per service (Compose: `mongodb://borrow-mongo:27017/borrow_db`, `mongodb://notification-mongo:27017/notification_db`; host ports 27019 / 27020)
- Notification documents are written from RabbitMQ consumers (not created by a public POST)
- Details: [DATA.md](DATA.md)

---

## Borrow / return — borrow-service

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/borrow` | Borrow a copy (`copyId`, `userId`); optional header `Idempotency-Key` |
| POST | `/api/return` | Return by `copyId` |
| GET | `/api/borrow/history?userId=` | Paged history for a user |
| GET | `/api/borrow/records` | Circulation records (optional `userId`, `status`, `from`, `to`, paging) |
| GET | `/api/borrow/user-stats` | Per-user borrow statistics |
| GET | `/api/borrow/{id}` | Get one borrow record |
| GET | `/api/borrow/current?userId=` | Active loans for a user |
| GET | `/api/borrow/overdue` | Overdue loans |

### Borrow body (JSON)

```json
{ "copyId": 1, "userId": 2 }
```

Use real IDs: approved student `userId` (Member 1) and `AVAILABLE` `copyId` (Member 2).

### Return body (JSON)

```json
{ "copyId": 1 }
```

---

## Reservations — `/api/reservations`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/reservations` | Create (`titleId`, `userId`) |
| GET | `/api/reservations` | List (optional `userId`) |
| GET | `/api/reservations/{id}` | Get one |
| DELETE | `/api/reservations/{id}` | Cancel |

### Create body (JSON)

```json
{ "titleId": 1, "userId": 2 }
```

---

## Notifications — `/api/notifications`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notifications?userId=` | List for user (`userId` **required**) |
| PATCH | `/api/notifications/{id}/read` | Mark as read (no body) |

---

## Lecture / demo order

1. `POST /api/borrow`
2. `GET /api/borrow/current?userId=`
3. `GET /api/notifications?userId=`
4. `PATCH /api/notifications/{id}/read`
5. `POST /api/return`
6. `GET /api/notifications?userId=` again
7. `POST /api/reservations` → `GET` → `DELETE`

Optional extras: `/api/borrow/overdue`, `/api/borrow/records`, `/api/borrow/user-stats`.

---

## Related frontend

- Librarian: scan borrow, scan return, reservations, overdue, circulation
- Student: borrowed books, reservations, notifications

## See also

- [borrow-service/README.md](../borrow-service/README.md) · [notification-service/README.md](../notification-service/README.md)
- [MEMBER_1.md](MEMBER_1.md) · [MEMBER_2.md](MEMBER_2.md) · [SWAGGER.md](SWAGGER.md) · [DATA.md](DATA.md)
