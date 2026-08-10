# Data & persistence (MongoDB)

SLMS uses **MongoDB only** for application data (no MySQL / JPA). Redis is used solely for **API Gateway rate limiting**.

## Topology

- Compose service: `mongo` (`mongo:7`)
- Host port: **27017**
- Pattern: **one MongoDB server, database-per-service**

| Service | Database | `MONGODB_URI` (Compose) |
|---------|----------|-------------------------|
| user-service | `users_db` | `mongodb://mongo:27017/users_db` |
| book-service | `books_db` | `mongodb://mongo:27017/books_db` |
| borrow-service | `borrow_db` | `mongodb://mongo:27017/borrow_db` |
| notification-service | `notification_db` | `mongodb://mongo:27017/notification_db` |

Local JARs default to `mongodb://localhost:27017/<db>` via each service’s `application.yml`.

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
| Users, books, borrows, notifications | MongoDB |

## Related docs

- [MEMBER_1.md](MEMBER_1.md) · [MEMBER_2.md](MEMBER_2.md) · [MEMBER_3.md](MEMBER_3.md)
- Root [README.md](../README.md) · [.env.example](../.env.example)
