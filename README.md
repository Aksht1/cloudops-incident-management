# CloudOps Incident Management Dashboard

A full-stack incident response dashboard for recording operational issues, monitoring service health, and coordinating resolution. The application combines a React dashboard with a REST API backed by MongoDB, with separate overview and incident-management pages.

## Screenshots

| Dashboard | Incident management |
| --- | --- |
| ![CloudOps dashboard](screenshots/dashboard.png) | ![Incident management](screenshots/incidents.png) |

![Create incident modal](screenshots/create-incident.png)

## Technology stack

- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose

## Features

- Dashboard with live incident totals by status and severity.
- Severity and status analytics, plus the five most recently updated incidents.
- Separate Dashboard and Incidents pages with persistent sidebar navigation.
- Incident search by title or description and severity/status filters.
- Create and edit incident modals with required-field validation and API feedback.
- Confirmation before deleting an incident.
- Incident details view with creation and last-updated timestamps.
- Responsive layout with mobile navigation and a horizontally scrollable incident table.
- REST API validation, loading states, and visible error and empty states.

## Project structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/      # Incident handlers and statistics
│   │   ├── middleware/      # API error handling
│   │   ├── models/          # Mongoose incident model
│   │   ├── routes/          # REST API routes
│   │   ├── utils/           # Request validation
│   │   ├── app.js
│   │   └── server.js
│   ├── test/                # Node.js validation tests
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Layout, modal, and shared UI
│   │   ├── contexts/        # Shared incident context
│   │   ├── hooks/           # React hooks
│   │   ├── pages/           # Dashboard, incidents, and details
│   │   ├── services/        # Incident API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
└── screenshots/
    ├── create-incident.png
    ├── dashboard.png
    └── incidents.png
```

## Requirements

- Node.js and npm compatible with the versions used by the frontend dependencies.
- MongoDB running locally or a MongoDB connection URI.

## Setup

Run the backend and frontend in separate terminals from the project root.

### 1. Install backend dependencies

```powershell
npm install --prefix .\backend
```

### 2. Configure the backend

Copy the example environment file and set `MONGODB_URI` to your MongoDB connection string:

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

The example URI uses a local database named `cloudops_incidents`. The backend also supports:

| Variable | Purpose | Default |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string | Required |
| `PORT` | Backend HTTP port | `5000` |
| `CLIENT_ORIGIN` | Allowed frontend origin for CORS | `http://localhost:5173` |

**Never commit actual `.env` files, MongoDB credentials, or other secrets.** Keep real connection strings in your local environment file.

### 3. Start the backend

```powershell
npm run dev --prefix .\backend
```

The API starts on `http://localhost:5000` by default. For a non-watch start, use `npm start --prefix .\backend`.

### 4. Install frontend dependencies

```powershell
npm install --prefix .\frontend
```

### 5. Configure and start the frontend

The frontend defaults to the API at `http://localhost:5000`. To use a different API origin, copy the frontend example and update `VITE_API_URL`:

```powershell
Copy-Item .\frontend\.env.example .\frontend\.env
```

Start the Vite development server:

```powershell
npm run dev --prefix .\frontend
```

Open the Vite URL displayed in the terminal.

## API

All API routes are prefixed with `/api`. Incident records include a required title and description, severity (`Low`, `Medium`, `High`, `Critical`), status (`Open`, `In Progress`, `Resolved`), and timestamps.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/incidents` | List incidents; supports optional `search`, `severity`, and `status` query parameters |
| `GET` | `/api/incidents/stats` | Aggregate counts by status and severity |
| `GET` | `/api/incidents/:id` | Read one incident |
| `POST` | `/api/incidents` | Create an incident |
| `PUT` / `PATCH` | `/api/incidents/:id` | Update an incident |
| `DELETE` | `/api/incidents/:id` | Delete an incident |

Invalid request data returns a `400` JSON response with validation details; unknown routes or incidents return `404`.

## Quality checks

Run the frontend linter:

```powershell
npm run lint --prefix .\frontend
```

Run the backend tests:

```powershell
npm test --prefix .\backend
```

Create a production frontend build:

```powershell
npm run build --prefix .\frontend
```
