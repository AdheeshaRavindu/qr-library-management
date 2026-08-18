# Data & persistence (MongoDB)

SLMS uses **MongoDB only** for application data (no MySQL / JPA). Redis is used solely for **API Gateway rate limiting**.

## Topology

- Pattern: **one MongoDB instance per service** (`mongo:7` Compose containers)
- Each instance stores that service’s database only
- Internal container port is always **27017**; host ports differ so local JARs can connect

| Service | Compose mongo | Host port | Database | `MONGODB_URI` (Compose) |
|---------|---------------|-----------|----------|-------------------------|
| user-service | `user-mongo` | 27017 | `users_db` | `mongodb://user-mongo:27017/users_db` |
| book-service | `book-mongo` | 27018 | `books_db` | `mongodb://book-mongo:27017/books_db` |
| borrow-service | `borrow-mongo` | 27019 | `borrow_db` | `mongodb://borrow-mongo:27017/borrow_db` |
| notification-service | `notification-mongo` | 27020 | `notification_db` | `mongodb://notification-mongo:27017/notification_db` |

Local JAR defaults (via each service’s `application.yml`):

| Service | Default `MONGODB_URI` |
|---------|----------------------|
| user-service | `mongodb://localhost:27017/users_db` |
| book-service | `mongodb://localhost:27018/books_db` |
| borrow-service | `mongodb://localhost:27019/borrow_db` |
| notification-service | `mongodb://localhost:27020/notification_db` |

Optional cloud: point `MONGODB_URI` at a MongoDB Atlas connection string (same DB names); keep apps/RabbitMQ/Redis elsewhere.

## Collections

| Database | Collections |
|----------|-------------|
| `users_db` | `users`, `shelves`, `counters` |
| `books_db` | `categories`, `book_titles`, `book_copies`, `counters` |
| `borrow_db` | `borrow_records`, `reservations`, `counters` |
| `notification_db` | `notifications`, `counters` |

Cross-service references stay as numeric fields (e.g. `userId`, `copyId`, `titleId`, `categoryId`, `shelfId`) — not MongoDB joins.

## Document IDs

APIs and the React client still use **numeric `Long` IDs**.

Each database has a `counters` collection. On insert, [`MongoSequenceService`](../common-library/src/main/java/com/slms/common/mongo/MongoSequenceService.java) allocates the next id (`findAndModify` upsert). Listeners filter by entity type so the wrong listener never handles another document’s save.

## Redis (not the app DB)

| Use | Store |
|-----|--------|
| Gateway `RequestRateLimiter` | Redis `:6379` |
| Users, books, borrows, notifications | Dedicated MongoDB instance per service |

## Related docs

- [MEMBER_1.md](MEMBER_1.md) · [MEMBER_2.md](MEMBER_2.md) · [MEMBER_3.md](MEMBER_3.md)
- Root [README.md](../README.md) · [.env.example](../.env.example)
