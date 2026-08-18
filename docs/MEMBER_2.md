# Member 2 — Books, Categories, Copies & QR

**Ownership:** `book-service` (catalog titles, categories, physical copies, QR labels/scan)

| Item | Value |
|------|--------|
| Port | `8082` |
| Database | `books_db` (MongoDB) |
| Swagger | http://localhost:8082/swagger-ui.html — see [SWAGGER.md](SWAGGER.md) |

Prefer gateway: `http://localhost:8080` with `Authorization: Bearer <JWT>`.

Copy statuses: `AVAILABLE` | `BORROWED` | `RESERVED` | `LOST`.

## Persistence

- Store: **MongoDB** database `books_db` (Spring Data MongoDB)
- Collections: `categories`, `book_titles`, `book_copies` (+ `counters` for Long IDs)
- Titles store `categoryId` as a Long field; copies store `titleId` / `shelfId` as Long fields (no SQL FKs)
- Env: `MONGODB_URI` (Compose: `mongodb://book-mongo:27017/books_db`; host `localhost:27018`)
- Details: [DATA.md](DATA.md)

---

## Categories — `/api/categories`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/categories` | List categories |
| GET | `/api/categories/{id}` | Get category |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/{id}` | Update category |
| DELETE | `/api/categories/{id}` | Delete category |

### Create / update body (JSON)

```json
{
  "name": "Computer Science",
  "description": "CS textbooks"
}
```

---

## Book titles — `/api/books`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/books` | Search/list (query: `title`, `author`, `isbn`, `categoryId`, `language`, paging) |
| GET | `/api/books/search` | Same as list (alias) |
| GET | `/api/books/{id}` | Get title |
| POST | `/api/books` | Create title |
| PUT | `/api/books/{id}` | Update title |
| POST | `/api/books/{id}/cover` | Upload cover (`multipart`, field name `cover`) |
| GET | `/api/books/{id}/cover` | Download cover image |
| DELETE | `/api/books/{id}` | Delete title |

Responses include `availableCopies` and `totalCopies` stock counts.

### Create / update body (JSON)

```json
{
  "isbn": "9780134685991",
  "title": "Effective Java",
  "author": "Joshua Bloch",
  "publisher": "Addison-Wesley",
  "edition": "3",
  "language": "en",
  "description": "Best practices",
  "categoryId": 1
}
```

---

## Copies & QR

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/books/{titleId}/copies` | List copies for a title |
| POST | `/api/books/{titleId}/copies` | Create copy (`shelfId` + matching `shelfCode` required) |
| GET | `/api/copies/{copyId}` | Get copy |
| PATCH | `/api/copies/{copyId}/status` | Update status `{ "status": "AVAILABLE" }` |
| DELETE | `/api/copies/{copyId}` | Hard-delete (rejected if `BORROWED`) |
| GET | `/api/copies/scan/{qrToken}` | Lookup by QR token (404 if unknown) |
| GET | `/api/copies/{copyId}/qr` | PNG QR label download |

### Create copy body (JSON)

```json
{
  "shelfId": 1,
  "shelfCode": "A1",
  "status": "AVAILABLE"
}
```

`shelfId` / `shelfCode` must match a shelf from Member 1 (`/api/shelves`).  
Response `data.id` is the **`copyId`** used by borrow; `data.qrToken` is used for scan.

---

## Internal (service-to-service only)

Used by borrow-service with `X-API-Key`.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/internal/copies/{copyId}` | Load copy before borrow |
| PATCH | `/internal/copies/{copyId}/status` | Set status (`BORROWED` / `AVAILABLE` / …) |

---

## Related frontend

- Librarian: books/copies + QR, categories
- Student: search, book detail

## See also

- [MEMBER_1.md](MEMBER_1.md) (shelves needed before copies) · [MEMBER_3.md](MEMBER_3.md) · [SWAGGER.md](SWAGGER.md) · [DATA.md](DATA.md)
