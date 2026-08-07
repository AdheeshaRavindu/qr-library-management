# SLMS Frontend (Horizon Library)

React + Vite SPA for students and librarians. Talks only to the API Gateway.

**Disclaimer:** Horizon Library logo and hero images in `src/assets/` are for educational demo use only. Remove or replace them before any other reuse — see [docs/DISCLAIMER.md](../docs/DISCLAIMER.md).

| Item | Value |
|------|--------|
| Dev server / Docker UI | http://localhost:5173 |
| API base | `VITE_API_BASE_URL` (default `http://localhost:8080`) |
| Google Client ID | `VITE_GOOGLE_CLIENT_ID` (must match backend `GOOGLE_CLIENT_ID`) |

## Local development

With the API stack running (e.g. `docker compose up` from the repo root):

```bash
cd frontend
cp .env.example .env
# Set VITE_GOOGLE_CLIENT_ID to the same Client ID as the backend
npm install
npm run dev
```

Dockerized UI (Nginx) is started by root `docker compose` on port **5173**.

### Google OAuth (librarian)

In [Google Cloud Console](https://console.cloud.google.com/) → Credentials → OAuth Web client:

- **Authorized JavaScript origins:** `http://localhost:5173`
- **Authorized redirect URIs:** `http://localhost:5173` (if required)

## Routes

| Role | Areas |
|------|--------|
| Student | Dashboard, search, book detail / reserve, borrowed, reservations, notifications, profile |
| Librarian | Dashboard, books/copies + QR, categories, shelves, scan borrow, scan return, reservations, overdue, circulation, users |
| Public | Login, student register (`/register`) |

Students register with multipart payment slip via the UI; librarians sign in with Google when their email matches `LIBRARIAN_EMAIL`.
