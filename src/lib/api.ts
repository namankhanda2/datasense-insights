import type { ResultColumn, SampleQuery } from '@/lib/sample-data';

export const apiBaseUrl = (import.meta.env['VITE_API_BASE_URL'] as string | undefined)?.replace(/\/$/, '') || '';

export type ApiChatResult = SampleQuery & { source: 'api'; explanation: string };

export type HealthResponse = { status: string; ai_configured: boolean; data: string };

export type MonthlyPoint = { month: string; revenue: number; profit: number; orders: number };
export type CategoryPoint = { category: string; revenue: number; profit: number; orders: number };
export type ProductPoint = { product_name: string; category: string; revenue: number; orders: number };
export type RegionPoint = { region: string; revenue: number; profit: number; orders: number };

export type OverviewResponse = {
  source: string;
  kpis: { total_revenue: number; total_profit: number; total_orders: number; average_order_value: number };
  monthly: MonthlyPoint[];
  top_products: ProductPoint[];
  regions: RegionPoint[];
};

export type CategoriesResponse = { source: string; categories: CategoryPoint[] };

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function formatMonthLabel(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return month;
  return MONTH_LABELS[Number(match[2]) - 1] ?? month;
}

export function slicePeriod<T>(rows: T[], period: string): T[] {
  if (period === 'h1') return rows.slice(0, 6);
  if (period === 'h2') return rows.slice(6);
  return rows;
}

export function parseApiError(data: unknown, status: number): string {
  if (data && typeof data === 'object' && 'detail' in data) {
    const detail = (data as { detail: unknown }).detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail[0] && typeof detail[0] === 'object' && detail[0] !== null && 'msg' in detail[0]) {
      return String((detail[0] as { msg: unknown }).msg);
    }
  }
  return `Request failed (${status}).`;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiBaseUrl) throw new Error('Backend URL is not configured. Set VITE_API_BASE_URL.');
  const res = await fetch(`${apiBaseUrl}${path}`, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(parseApiError(data, res.status));
  return data as T;
}

export function fetchHealth(): Promise<HealthResponse> {
  return apiFetch('/health');
}

export function fetchOverview(): Promise<OverviewResponse> {
  return apiFetch('/api/analytics/overview');
}

export function fetchCategories(): Promise<CategoriesResponse> {
  return apiFetch('/api/analytics/categories');
}

export async function askBackend(question: string): Promise<ApiChatResult> {
  const data = await apiFetch<{ sql: string; columns?: string[]; rows?: SampleQuery['rows']; explanation?: string }>(
    '/api/chat',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) },
  );
  const columns: string[] = data.columns ?? [];
  return {
    source: 'api',
    id: `api-${Date.now()}`,
    question,
    title: question,
    sql: data.sql,
    explanation: data.explanation ?? '',
    columns: columns.map((key): ResultColumn =>
      /revenue|profit|value/.test(key)
        ? { key, label: key.replace(/_/g, ' '), format: 'currency' }
        : /orders|quantity|count/.test(key)
          ? { key, label: key.replace(/_/g, ' '), format: 'number' }
          : { key, label: key.replace(/_/g, ' ') },
    ),
    rows: data.rows ?? [],
  };
}
