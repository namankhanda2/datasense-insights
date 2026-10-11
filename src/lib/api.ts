import type { ResultColumn, SampleQuery } from '@/lib/sample-data';

export const apiBaseUrl = (import.meta.env['VITE_API_BASE_URL'] as string | undefined)?.replace(/\/$/, '') || '';

export type ApiChatResult = SampleQuery & { source: 'api'; explanation: string };

export async function askBackend(question: string): Promise<ApiChatResult> {
  const res = await fetch(`${apiBaseUrl}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : `Request failed (${res.status}).`);
  const columns: string[] = data.columns ?? [];
  return {
    source: 'api', id: `api-${Date.now()}`, question, title: question, sql: data.sql, explanation: data.explanation ?? '',
    columns: columns.map((key): ResultColumn => /revenue|profit|value/.test(key) ? { key, label: key.replace(/_/g, ' '), format: 'currency' } : { key, label: key.replace(/_/g, ' ') }),
    rows: data.rows ?? [],
  };
}
