# Northstar Operations Dashboard

A responsive operations dashboard built with React, TypeScript and Python to monitor transaction activity, revenue metrics and payment performance.

## 🔗 Live Links

- **Live Dashboard:** https://northstar-operations-dashboard.vercel.app
- **Backend API:** https://orthstar-operations-dashboard-v2.onrender.com
- **API Health Check:** https://orthstar-operations-dashboard-v2.onrender.com/health

## Project Overview

Northstar Operations Dashboard provides a centralized interface for monitoring business transactions and key performance indicators.

## Features

- Four KPI cards.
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

**Frontend:** React, TypeScript, Vite, CSS Modules.

**Backend:** Python, SQLite, REST API.

**Deployment:** Vercel, Render.

**Version Control:** GitHub.

## Project Structure

```text
northstar-operations-dashboard/
├── DATA/
│   └── transactions_96.csv
├── LOCAL_API/
│   ├── server.py
│   └── requirements.txt
├── src/
│   ├── components/
│   ├── styles/
│   ├── App.tsx
│   ├── api.ts
│   ├── main.tsx
│   └── types.ts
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

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API URL

Create `.env.local` in the project root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8765
```

### 4. Start Backend

```bash
pip install -r LOCAL_API/requirements.txt
python LOCAL_API/server.py
```

### 5. Start Frontend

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

The frontend uses:

`VITE_API_BASE_URL`

Configure this variable with the appropriate backend API URL.

## Deployment

- Frontend hosted on Vercel.
- Backend hosted on Render.
- Source code managed through GitHub.

## Database Note

The backend initializes its SQLite database using the supplied transaction CSV file when the database is empty.

Persistent storage or a managed database is recommended for production data retention.

## Project Status

Frontend and backend successfully deployed.

Core dashboard functionality and responsive layouts are operational.
