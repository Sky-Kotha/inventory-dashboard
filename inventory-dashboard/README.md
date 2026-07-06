# Inventory Movement Dashboard

Full-stack inventory movement tracker with SHA-256 file verification, filters, charts and paginated table.

**Stack:** Spring Boot 3 (Java 17) · React 18 + Recharts · Vite

---

## Project Structure

```
inventory-dashboard/
├── backend/          # Spring Boot REST API
│   └── src/
│       ├── main/java/com/inventory/dashboard/
│       │   ├── controller/MovementController.java
│       │   ├── service/MovementService.java
│       │   ├── model/Movement.java
│       │   └── config/CorsConfig.java
│       └── main/resources/
│           ├── application.properties
│           └── movements.json         ← seed data
└── frontend/         # React + Vite SPA
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── FileUpload.jsx
        │   ├── FiltersPanel.jsx
        │   ├── MovementsTable.jsx
        │   └── Charts.jsx
        └── utils/
            ├── api.js
            └── sha256.js
```

---

## Running Locally

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+

---

### 1. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at **http://localhost:8080**

On first run it reads the bundled `movements.json` seed file.  
After a successful upload via the UI, data is persisted to `./data/movements.json` (relative to where you ran the server).

---

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

Vite proxies `/api/*` → `http://localhost:8080` so no CORS issues in dev.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/movements` | Filtered movements (`from`, `to`, `type`, `warehouse`) |
| POST | `/api/verify-file` | Upload JSON + SHA-256 digest, verify, persist |
| GET | `/api/warehouses` | Distinct warehouse names |

### GET /api/movements query params

| Param | Type | Required | Example |
|-------|------|----------|---------|
| from | YYYY-MM-DD | Yes | 2026-01-01 |
| to | YYYY-MM-DD | Yes | 2026-06-30 |
| type | IN \| OUT | No | IN |
| warehouse | string | No | WH-NORTH |

### POST /api/verify-file

Multipart form:
- `file` — the JSON file
- `sha256` — hex string computed by the frontend

Returns `{ valid, message, count, data[] }`.

---

## Features

- **SHA-256 verification** — hash computed in browser (Web Crypto API), recomputed server-side, compared before persisting
- **Filters** — date range (required), movement type (IN/OUT/All), warehouse dropdown
- **Paginated table** — 10 rows per page, reflects active filters
- **Pie chart** — IN vs OUT proportion of total quantity
- **Area/line chart** — daily IN and OUT trend
- **Persistent storage** — uploaded dataset replaces seed; survives server restarts

---

## Trade-offs / Notes

- Data is stored in a flat JSON file for simplicity (no database required). For production, swap `MovementService` to use JPA + PostgreSQL.
- No authentication — add Spring Security if deploying publicly.
- Frontend SHA-256 is computed via the browser's built-in `crypto.subtle` API (no extra library needed).
- The 10 000-record seed dataset is bundled in `src/main/resources/movements.json`.
