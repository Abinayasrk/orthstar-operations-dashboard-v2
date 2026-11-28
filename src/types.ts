export interface Transaction {
  transaction_id: string;
  date: string;
  customer_id: string;
  product: string;
  category: string;
  channel: 'Online' | 'Partner' | 'Reseller' | 'Direct';
  status: 'Paid' | 'Pending' | 'Failed';
  amount_inr: number;
  payment_method: string;
  region: string;
}
export interface Metrics {
  gross_revenue_inr: number;
  transactions: number;
  average_paid_order_inr: number;
  payment_success_rate_pct: number;
  paid_orders: number;
  pending_orders: number;
  failed_orders: number;
}
export interface TransactionsResponse { transactions: Transaction[]; count: number; updated_at: string }
