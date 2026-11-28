import type { Metrics, TransactionsResponse } from './types';
const BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8765';
export async function fetchMetrics(): Promise<Metrics> {
  const response = await fetch(`${BASE}/api/metrics`);
  if (!response.ok) throw new Error(`Metrics HTTP ${response.status}`);
  return response.json() as Promise<Metrics>;
}
export async function fetchTransactions(): Promise<TransactionsResponse> {
  const response = await fetch(`${BASE}/api/transactions`);
  if (!response.ok) throw new Error(`Transactions HTTP ${response.status}`);
  return response.json() as Promise<TransactionsResponse>;
}
