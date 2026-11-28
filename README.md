# Northstar Operations Dashboard

A responsive sales operations dashboard built with React, TypeScript, and Vite to monitor transaction activity, revenue performance, and payment status.

## Live Demo

- **Live Dashboard:** https://northstar-operations-dashboard.vercel.app
- **GitHub Repository:** https://github.com/Abinayasrk/orthstar-operations-dashboard-v2
- **Frontend Hosting:** Vercel
- **Backend API:** https://orthstar-operations-dashboard-v2.onrender.com

## Project Overview

Northstar Operations is a sales monitoring dashboard designed to provide a clear overview of revenue, transaction activity, and payment performance.

The dashboard provides KPI summaries, transaction search, filtering, sorting, pagination, and responsive layouts for desktop, tablet, and mobile devices.

## Key Features

### 1. Dashboard Overview

Four reusable KPI cards:

- Gross Revenue (INR) – Revenue from paid transactions.
- Total Transactions – Total transaction count.
- Average Paid Order Value – Average value of paid orders.
- Payment Success Rate – Percentage of successful payments.

### 2. Transaction Management

- Transaction ID search.
- Customer ID search.
- Product search.
- Case-insensitive search.
- Status filtering (Paid, Pending, Failed).
- Channel filtering (Online, Partner, Reseller, Direct).
- Combined Status and Channel filtering.
- Date sorting (Ascending / Descending).
- Amount sorting (Ascending / Descending).
- Matching record count.
- Pagination with 10 records per page.
- Empty state handling.

### 3. Data Refresh

- Manual data refresh.
- Automatic data refresh every 10 seconds.
- Updated timestamp display.
- API-based data fetching.

### 4. Responsive Design

Designed for screen widths from 320px to 1440px.

- Desktop sidebar navigation.
- Tablet-friendly layout.
- Collapsible mobile navigation.
- Horizontally scrollable transaction table.
- Responsive KPI cards.

### 5. Accessibility

- Semantic HTML structure.
- CSS Modules.
- Visible focus states.
- Accessible input labels.
- Keyboard-operable buttons.
- ARIA sort attributes.
- Text-based transaction status labels.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Language | TypeScript |
| Build Tool | Vite |
| Styling | CSS Modules |
| Backend | Python |
| Database | SQLite |
| API Communication | REST API |
| Frontend Deployment | Vercel |
| Backend Hosting | Render |

## API Integration

The dashboard is designed to communicate with the following API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health status |
| GET | `/api/metrics` | Dashboard KPI metrics |
| GET | `/api/transactions` | Transaction records |
| POST | `/api/transactions` | Append a transaction for local integration testing |

The frontend API base URL is configurable through the `VITE_API_BASE_URL` environment variable.

Default local API URL:

`http://127.0.0.1:8765`

**Note:** The Vercel deployment is the live frontend preview. Local API integration is available for development and testing. Do not assume the hosted backend is connected to the production frontend unless the hosted endpoints have been independently verified.

## Getting Started

### Prerequisites

- Node.js
- npm
- Python (for local backend setup)

### Frontend Installation

Clone the repository:

```bash
git clone https://github.com/Abinayasrk/orthstar-operations-dashboard-v2.git
```

Navigate to the frontend directory:

```bash
cd orthstar-operations-dashboard-v2/REACT_VITE_STARTER
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

### Environment Configuration

Create a `.env` file in the frontend project directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8765
```

Restart the development server after changing environment variables.

## Testing and Verification

The following functionality has been manually checked during development:

- Transaction search by product.
- Transaction search by transaction ID.
- Status filtering.
- Channel filtering.
- Combined Status and Channel filtering.
- Clear filters.
- Date and Amount sorting.
- Pagination.
- Empty state display.
- Automatic refresh.
- Responsive layouts.
- Chrome browser testing.
- Firefox browser testing.
- Production build.

Production build command:

```bash
npm run build
```

Result: Successful production build.

## Deployment

The frontend is deployed using Vercel.

Production URL:

https://northstar-operations-dashboard.vercel.app

Latest production deployment status: Ready.

## Project Structure

```text
REACT_VITE_STARTER/
│
├── src/
│   ├── components/
│   │   ├── DashboardLayout.tsx
│   │   ├── DashboardLayout.module.css
│   │   ├── StatCard.tsx
│   │   ├── StatCard.module.css
│   │   ├── TransactionTable.tsx
│   │   └── TransactionTable.module.css
│   │
│   ├── styles/
│   ├── api.ts
│   ├── types.ts
│   └── App.tsx
│
├── package.json
├── vite.config.ts
└── README.md
```

## Project Status

The responsive dashboard frontend has been implemented and deployed.

Core transaction search, filtering, sorting, pagination, and responsive functionality have been manually verified.

---

**Northstar Operations Dashboard**

Developed by Abinaya.
