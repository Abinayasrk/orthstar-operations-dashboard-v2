import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { DashboardLayout } from './components/DashboardLayout';
import { StatCard } from './components/StatCard';
import { TransactionTable } from './components/TransactionTable';
import { fetchMetrics, fetchTransactions } from './api';

import type { Metrics, Transaction } from './types';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

interface RevenueWeek {
  label: string;
  revenue: number;
}

function getWeeklyRevenue(
  transactions: Transaction[],
): RevenueWeek[] {
  const weeks = new Map<string, number>();

  transactions.forEach((transaction) => {
    if (transaction.status !== 'Paid') return;

    const date = new Date(`${transaction.date}T00:00:00`);

    if (Number.isNaN(date.getTime())) return;

    const day = date.getDay();

    date.setDate(date.getDate() - ((day + 6) % 7));

    const key = date.toISOString().slice(0, 10);

    weeks.set(
      key,
      (weeks.get(key) || 0) + transaction.amount_inr,
    );
  });

  return Array.from(weeks.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([date, revenue]) => ({
      label: new Date(`${date}T00:00:00`).toLocaleDateString(
        'en-IN',
        {
          day: '2-digit',
          month: 'short',
        },
      ),
      revenue,
    }));
}

export default function App() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [updatedAt, setUpdatedAt] = useState('');

  // Prevent overlapping API requests.
  const requestInProgress = useRef(false);

  // Load dashboard data.
  const loadDashboard = useCallback(
    async (showLoading = true) => {
      if (requestInProgress.current) return;

      requestInProgress.current = true;

      if (showLoading) {
        setLoading(true);
      }

      try {
        const [metricsData, transactionData] = await Promise.all([
          fetchMetrics(),
          fetchTransactions(),
        ]);

        setMetrics(metricsData);

        setTransactions(transactionData.transactions);

        setUpdatedAt(transactionData.updated_at);

        setError('');
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load dashboard data.',
        );
      } finally {
        requestInProgress.current = false;

        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [],
  );

  // Initial dashboard load.
  useEffect(() => {
    void loadDashboard();

  }, [loadDashboard]);

  // Automatically refresh every 10 seconds.
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void loadDashboard(false);
    }, 10000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadDashboard]);

  // Calculate weekly revenue.
  const weeklyRevenue = useMemo(
    () => getWeeklyRevenue(transactions),
    [transactions],
  );

  const maximumRevenue = Math.max(
    ...weeklyRevenue.map((week) => week.revenue),
    1,
  );

  return (
    <DashboardLayout>

      {/* DASHBOARD HEADER */}

      <div className="dashboard-heading">

        <div>
          <h1>Sales Performance</h1>

          <p>
            A clearer view of revenue, orders and payment activity.
          </p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={() => void loadDashboard()}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : '↻ Refresh Data'}
        </button>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="error-message" role="alert">
          Connection issue: {error}

          <button
            type="button"
            onClick={() => void loadDashboard()}
          >
            Retry
          </button>
        </div>
      )}

      {/* LOADING */}

      {loading && !metrics && (
        <p role="status">
          Loading sales dashboard...
        </p>
      )}

      {metrics && (
        <>

          {/* METRIC CARDS */}

          <section
            className="stats-grid"
            aria-label="Sales metrics"
          >

            <StatCard
              title="Gross Revenue"
              value={currency.format(metrics.gross_revenue_inr)}
              description="Revenue from paid orders"
            />

            <StatCard
              title="Transactions"
              value={metrics.transactions.toLocaleString('en-IN')}
              description="All transaction events"
            />

            <StatCard
              title="Average Paid Order"
              value={currency.format(metrics.average_paid_order_inr)}
              description="Paid orders only"
            />

            <StatCard
              title="Payment Success"
              value={`${metrics.payment_success_rate_pct}%`}
              description="Share of all orders"
            />

          </section>

          {/* REVENUE TREND */}

          <section
            className="revenue-panel"
            aria-labelledby="revenue-heading"
          >

            <div className="section-header">

              <div>
                <h2 id="revenue-heading">
                  Revenue Trend
                </h2>

                <p>
                  Weekly revenue performance
                </p>
              </div>

              <span className="chart-badge">
                Last 12 Weeks
              </span>

            </div>

            {weeklyRevenue.length > 0 ? (

              <div
                className="revenue-chart"
                role="img"
                aria-label="Weekly paid revenue bar chart"
              >

                {weeklyRevenue.map((week) => (

                  <div
                    className="revenue-column"
                    key={week.label}
                  >

                    <span className="revenue-value">
                      {currency.format(week.revenue)}
                    </span>

                    <div
                      className="revenue-bar"
                      style={{
                        height: `${
                          Math.max(
                            (week.revenue / maximumRevenue) * 100,
                            5,
                          )
                        }%`,
                      }}
                      title={`${week.label}: ${currency.format(week.revenue)}`}
                    />

                    <span className="revenue-label">
                      {week.label}
                    </span>

                  </div>

                ))}

              </div>

            ) : (

              <p>
                No paid transaction data available.
              </p>

            )}

          </section>

          {/* TRANSACTION SUMMARY */}

          <div className="transaction-heading">

            <h2>Transactions</h2>

            <span>
              {metrics.paid_orders} Paid ·{' '}
              {metrics.pending_orders} Pending ·{' '}
              {metrics.failed_orders} Failed
            </span>

          </div>

          {/* TRANSACTION TABLE */}

          <TransactionTable
            transactions={transactions}
          />

          {/* LAST UPDATED */}

          <p className="updated-text">
            Last updated:{' '}

            {updatedAt
              ? new Date(updatedAt).toLocaleString('en-IN')
              : '—'}
          </p>

        </>
      )}

    </DashboardLayout>
  );
}