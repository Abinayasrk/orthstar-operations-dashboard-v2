
import { useMemo, useState } from 'react';
import type { Transaction } from '../types';
import styles from './TransactionTable.module.css';

interface Props {
  transactions: Transaction[];
}

type SortKey = 'date' | 'amount_inr';
type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 10;

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function TransactionTable({ transactions }: Props) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [channel, setChannel] = useState('All');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDirection, setSortDirection] =
    useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  // Get available channels from API data
  const channels = useMemo(() => {
    return Array.from(
      new Set(transactions.map((item) => item.channel).filter(Boolean))
    ).sort();
  }, [transactions]);

  // Search, filter and sort
  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions
      .filter((transaction) => {
        const matchesSearch =
          !query ||
          transaction.transaction_id.toLowerCase().includes(query) ||
          transaction.customer_id.toLowerCase().includes(query) ||
          transaction.product.toLowerCase().includes(query);

        const matchesStatus =
          status === 'All' || transaction.status === status;

        const matchesChannel =
          channel === 'All' || transaction.channel === channel;

        return matchesSearch && matchesStatus && matchesChannel;
      })
      .sort((a, b) => {
        const comparison =
          sortKey === 'date'
            ? a.date.localeCompare(b.date)
            : a.amount_inr - b.amount_inr;

        return sortDirection === 'asc'
          ? comparison
          : -comparison;
      });
  }, [transactions, search, status, channel, sortKey, sortDirection]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;

  const visibleTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((previous) =>
        previous === 'asc' ? 'desc' : 'asc'
      );
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }

    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('All');
    setChannel('All');
    setCurrentPage(1);
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString('en-IN');
  };

  return (
    <section
      id="transactions"
      className={styles.section}
      aria-labelledby="transaction-heading"
    >
      {/* Heading */}
      <div className={styles.heading}>
        <div>
          <h2 id="transaction-heading">Transaction History</h2>
          <p>Monitor and manage all sales transactions.</p>
        </div>

        <span className={styles.count}>
          {filteredTransactions.length} Records
        </span>
      </div>

      {/* Search and Filters */}
      <div className={styles.filters}>
        <input
          type="search"
          className={styles.search}
          placeholder="Search transaction, customer or product..."
          aria-label="Search transactions"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>

        <select
          aria-label="Filter by channel"
          value={channel}
          onChange={(event) => {
            setChannel(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Channels</option>

          {channels.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={styles.clearButton}
          onClick={clearFilters}
        >
          Clear
        </button>
      </div>

      {/* Empty State */}
      {filteredTransactions.length === 0 ? (
        <div className={styles.empty} role="status">
          <h3>No transactions found</h3>
          <p>Try changing your search or filters.</p>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          {/* Transaction Table */}
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Transaction ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Channel</th>

                  <th
                    scope="col"
                    aria-sort={
                      sortKey === 'date'
                        ? sortDirection === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('date')}
                      aria-label={`Sort by date ${
                        sortKey === 'date' ? sortDirection : ''
                      }`}
                    >
                      Date{' '}
                      {sortKey === 'date'
                        ? sortDirection === 'asc'
                          ? '↑'
                          : '↓'
                        : '↕'}
                    </button>
                  </th>

                  <th
                    scope="col"
                    aria-sort={
                      sortKey === 'amount_inr'
                        ? sortDirection === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('amount_inr')}
                      aria-label={`Sort by amount ${
                        sortKey === 'amount_inr' ? sortDirection : ''
                      }`}
                    >
                      Amount{' '}
                      {sortKey === 'amount_inr'
                        ? sortDirection === 'asc'
                          ? '↑'
                          : '↓'
                        : '↕'}
                    </button>
                  </th>

                  <th scope="col">Status</th>
                </tr>
              </thead>

              <tbody>
                {visibleTransactions.map((transaction) => (
                  <tr key={transaction.transaction_id}>
                    <td className={styles.transactionId}>
                      {transaction.transaction_id}
                    </td>

                    <td>{transaction.product}</td>

                    <td>{transaction.channel}</td>

                    <td>{formatDate(transaction.date)}</td>

                    <td className={styles.amount}>
                      {currency.format(transaction.amount_inr)}
                    </td>

                    <td>
                      <span
                        className={`${styles.status} ${
                          styles[transaction.status.toLowerCase()]
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={styles.pagination}>
            <span>
              Showing {startIndex + 1}–
              {Math.min(
                startIndex + PAGE_SIZE,
                filteredTransactions.length
              )}{' '}
              of {filteredTransactions.length} transactions
            </span>

            <div className={styles.pageButtons}>
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage(safePage - 1)}
              >
                Previous
              </button>

              <span>
                Page {safePage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage(safePage + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
