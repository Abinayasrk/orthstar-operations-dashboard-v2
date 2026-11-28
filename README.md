# Northstar Operations Dashboard

A responsive operations dashboard built with React, TypeScript and Python to monitor transaction activity, revenue metrics and payment performance.

## Live Demo

Northstar Operations Dashboard — deployed on Vercel.

## Project Overview

Northstar Operations Dashboard provides a centralized interface for monitoring business transactions and key performance indicators.

## Features

- Four live KPI cards.
- Gross revenue monitoring.
- Transaction count and average paid order value.
- Payment success rate.
- Searchable transaction table.
- Status and region filtering.
- Date and amount sorting.
- Pagination.
- Automatic data refresh.
- Loading, error and empty states.
- Responsive desktop, tablet and mobile layouts.
- REST API integration.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- CSS Modules

### Backend
- Python
- SQLite
- REST API

### Deployment
- Vercel — Frontend
- Render — Backend API
- GitHub — Source control

## Project Structure

```text
northstar-operations-dashboard/
│
├── DATA/
│   └── transactions_96.csv
│
├── LOCAL_API/
│   ├── server.py
│   └── requirements.txt
│
├── src/
│   ├── components/
│   ├── styles/
│   ├── App.tsx
│   ├── api.ts
│   ├── main.tsx
│   └── types.ts
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Local Installation

### 1. Clone the Repository

```bash
git clone <GITHUB_REPOSITORY_URL>
cd northstar-operations-dashboard-v2
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure API URL

Create a `.env.local` file in the project root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8765
```

### 4. Start the Backend

```bash
pip install -r LOCAL_API/requirements.txt
python LOCAL_API/server.py
```

### 5. Start the Frontend

Open another terminal:

```bash
npm run dev
```

### 6. Production Build

```bash
npm run build
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/api/metrics` | Dashboard KPI metrics |
| GET | `/api/transactions` | Retrieve transactions |
| POST | `/api/transactions` | Add a transaction |

## Environment Configuration

The frontend uses the following environment variable:

`VITE_API_BASE_URL`

Set this variable to the appropriate backend API URL for local or production environments.

## Deployment

- Frontend: Vercel
- Backend: Render

## Database Note

The backend initializes its SQLite database using the supplied transaction CSV file when the database is empty.

For persistent production data, configure persistent storage or a managed database.

## Project Status

Frontend and backend deployed successfully.

Core dashboard features and responsive layouts are operational.
