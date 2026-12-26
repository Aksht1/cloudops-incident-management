# CloudOps Incident Management Dashboard

A MERN incident-management app with a React + Vite dashboard and an Express + MongoDB API.

## Requirements

- Node.js and npm compatible with the Vite version in `frontend/package.json`
- MongoDB running locally or a MongoDB connection URI

## Setup

1. Install backend dependencies:

   ```powershell
   npm install --prefix .\backend
   ```

2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` for your MongoDB instance. The example points to a local database named `cloudops_incidents`.

3. Start the API:

   ```powershell
   npm run dev --prefix .\backend
   ```

   The API listens on `http://localhost:5000` by default. `CLIENT_ORIGIN` controls the allowed frontend origin.

4. In another terminal:

   **Install frontend dependencies:**
   ```powershell
   npm install --prefix .\frontend
   ```

   **Start frontend development server:**
   ```powershell
   npm run dev --prefix .\frontend
   ```

   Open the Vite URL printed in the terminal. The frontend expects the API at `http://localhost:5000`; set `VITE_API_URL` in `frontend/.env` to a different API origin if needed.

## Features

- Create, view, edit, and delete incidents
- Required title and description, severity (`Low`, `Medium`, `High`, `Critical`), and status (`Open`, `In Progress`, `Resolved`)
- Dashboard totals by status and severity
- Search title/description and filter by severity or status
- Client and server validation, loading states, and API error messages

## API

All endpoints are prefixed with `/api`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API health check |
| `GET` | `/incidents` | List incidents; optional `search`, `severity`, and `status` query parameters |
| `GET` | `/incidents/stats` | Aggregate incident counts by status and severity |
| `GET` | `/incidents/:id` | Read one incident |
| `POST` | `/incidents` | Create an incident |
| `PUT` / `PATCH` | `/incidents/:id` | Update an incident |
| `DELETE` | `/incidents/:id` | Delete an incident |

The incident body accepts `title`, `description`, `severity`, and `status`. Severity and status values are validated against the options above. Invalid input returns a `400` JSON response with field details; missing records return `404`.

## Checks

Run the backend validation tests:

```powershell
npm test --prefix .\backend
```

Build the production frontend:

```powershell
npm run build --prefix .\frontend
```
