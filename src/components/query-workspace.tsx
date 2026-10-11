import { useState } from 'react';
import { ArrowRight, MessageSquareText, Code2, Copy, Check, ArrowDownUp, Search, Download, ChevronLeft, ChevronRight, Table2, Database, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiBaseUrl, askBackend, type ApiChatResult } from '@/lib/api';
import { sampleQueries, currency, number, downloadCsv, type SampleQuery, type ResultColumn } from '@/lib/sample-data';

export function QuestionInput({ onSelect, onLive }: { onSelect: (query: SampleQuery) => void; onLive?: (result: ApiChatResult) => void }) {
  const [question, setQuestion] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  async function analyze() {
    const q = question.trim();
    if (apiBaseUrl && onLive && q.length >= 3) {
      setLoading(true); setNotice('');
      try { const result = await askBackend(q); onLive(result); setNotice(`Live result from the backend (${result.rows.length} rows, seeded sample database).`); }
      catch (e) { setNotice(`Analysis failed: ${e instanceof Error ? e.message : 'backend unreachable'}`); }
      finally { setLoading(false); }
      return;
    }
    const match = sampleQueries.find(query => query.question.toLowerCase().replace(/[?.]/g, '') === q.toLowerCase().replace(/[?.]/g, ''));
    if (match) { onSelect(match); setNotice('Precomputed sample results loaded. No AI request was made.'); }
    else setNotice('Live analysis is not connected. Select an example question to view its precomputed sample results.');
  }
  return <section className="panel p-5"><div className="mb-4 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><MessageSquareText className="size-4 text-primary" /><h2 className="text-sm font-semibold">Ask your data</h2></div><span className="rounded border border-border px-2 py-0.5 text-[10px] text-muted-foreground">{apiBaseUrl ? 'Backend connected' : 'Sample queries'}</span></div><form onSubmit={e => { e.preventDefault(); void analyze(); }} className="flex gap-3 max-sm:flex-col"><div className="relative flex-1"><MessageSquareText className="absolute left-3.5 top-3.5 size-4 text-muted-foreground" /><Input className="h-11 bg-background pl-10 text-xs" aria-label="Ask a question about your data" placeholder="Ask a question about your business data..." value={question} onChange={e => setQuestion(e.target.value)} /></div><Button type="submit" className="h-11 px-6" disabled={loading}>{loading && <Loader2 className="animate-spin" />}{loading ? 'Analyzing…' : 'Analyze'}{!loading && <ArrowRight />}</Button></form><div className="mt-3 flex flex-wrap items-center gap-2"><span className="mr-1 text-[10px] text-muted-foreground">Try an example:</span>{sampleQueries.map(query => <Button variant="suggestion" size="sm" key={query.id} className="h-auto min-h-7 whitespace-normal py-1.5 text-left text-[10px]" onClick={() => { setQuestion(query.question); setNotice(''); }}>{query.id === 'categories' ? 'Highest revenue category' : query.id === 'monthly' ? 'Monthly sales trends' : query.id === 'products' ? 'Top 5 products' : 'Compare regions'}<ArrowRight className="size-3" /></Button>)}</div>{notice && <p role="status" className="mt-3 text-xs text-muted-foreground">{notice}</p>}</section>;
}

function HighlightedSql({ sql }: { sql: string }) {
  const tokens = sql.split(/(\b(?:SELECT|AS|FROM|GROUP BY|ORDER BY|DESC|LIMIT|SUM|DATE_TRUNC)\b|'[^']*'|\b\d+\b)/g);
  return <>{tokens.map((token, i) => <span key={i} className={/^(SELECT|AS|FROM|GROUP BY|ORDER BY|DESC|LIMIT)$/.test(token) ? 'text-sql-keyword' : /^(SUM|DATE_TRUNC)$/.test(token) ? 'text-sql-function' : /^'|^\d+$/.test(token) ? 'text-sql-number' : ''}>{token}</span>)}</>;
}

export function SqlViewer({ query }: { query: SampleQuery }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  async function copy() { try { await navigator.clipboard.writeText(query.sql); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError('Copy is unavailable. Select the query text to copy it.'); } }
  return <section className="panel"><div className="flex items-center justify-between gap-2 px-5 py-3"><div className="flex items-center gap-2"><Code2 className="size-4 text-muted-foreground" /><h2 className="text-xs font-semibold">SQL query</h2><span className="ml-1 text-[10px] text-muted-foreground">{'source' in query ? 'AI-generated, validated' : 'Prewritten sample'}</span></div><Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={copy}>{copied ? <Check /> : <Copy />}{copied ? 'Copied' : 'Copy SQL'}</Button></div><div className="sql-code flex px-5 py-4"><div aria-hidden="true" className="mr-5 select-none border-r border-sidebar-border pr-4 text-sidebar-foreground/50">{query.sql.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}</div><pre className="m-0"><code><HighlightedSql sql={query.sql} /></code></pre></div>{error && <p role="status" className="p-3 text-xs text-destructive">{error}</p>}</section>;
}

export function ResultsTable({ query }: { query: SampleQuery }) {
  const [filter, setFilter] = useState('');
  const [sort, setSort] = useState<{ key: string; desc: boolean } | null>(null);
  const [page, setPage] = useState(0);
  const filtered = query.rows.filter(row => Object.values(row).some(value => String(value).toLowerCase().includes(filter.toLowerCase())));
  const sorted = [...filtered].sort((a, b) => { if (!sort) return 0; const x = a[sort.key], y = b[sort.key]; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * (sort.desc ? -1 : 1); });
  const pageCount = Math.max(1, Math.ceil(sorted.length / 5));
  const currentPage = Math.min(page, pageCount - 1);
  const rows = sorted.slice(currentPage * 5, currentPage * 5 + 5);
  const format = (value: string | number, col: ResultColumn) => typeof value === 'number' ? col.format === 'currency' ? currency(value) : number(value) : value;
  return <section className="panel"><div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div className="flex items-center gap-2"><Table2 className="size-4 text-primary" /><h2 className="text-sm font-semibold">Query results</h2><span className="rounded bg-success-subtle px-2 py-0.5 text-[10px] font-medium text-success">{query.rows.length} rows</span></div><div className="flex items-center gap-2"><div className="relative"><Search className="absolute left-2.5 top-2 size-3.5 text-muted-foreground" /><Input className="h-8 w-40 pl-8 text-xs" placeholder="Filter results..." aria-label="Filter results" value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }} /></div><Button variant="outline" size="sm" className="h-8 text-[11px]" onClick={() => downloadCsv(query)}><Download />Export<span className="hidden sm:inline">CSV</span></Button></div></div><div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left text-xs"><thead className="border-y border-border bg-background"><tr><th className="w-12 px-5 py-3 text-[10px] font-medium text-muted-foreground">#</th>{query.columns.map((col, i) => <th key={col.key} className={`px-4 py-2 ${i > 0 ? 'text-right' : ''}`} aria-sort={sort?.key === col.key ? sort.desc ? 'descending' : 'ascending' : 'none'}><Button variant="ghost" size="sm" className={`h-7 px-0 text-[10px] font-medium text-muted-foreground ${i > 0 ? 'ml-auto' : ''}`} onClick={() => setSort({ key: col.key, desc: sort?.key === col.key ? !sort.desc : true })}>{col.label}<ArrowDownUp className="size-3" /></Button></th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={String(row[query.columns[0]?.key ?? ''])} className="border-b border-border/65 transition-colors hover:bg-muted/40"><td className="px-5 py-3.5 text-[11px] text-muted-foreground">{String(currentPage * 5 + i + 1).padStart(2, '0')}</td>{query.columns.map((col, j) => <td key={col.key} className={`px-4 py-3.5 ${j > 0 ? 'text-right tabular-nums' : 'font-medium'}`}>{col.key === 'category' && query.id === 'categories' && <span className="mr-2 inline-block size-1.5 rounded-full bg-chart-2" />}{format(row[col.key] ?? '', col)}</td>)}</tr>)}{!rows.length && <tr><td colSpan={query.columns.length + 1} className="p-8 text-center text-muted-foreground">No matching results.</td></tr>}</tbody></table></div><div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-[10px] text-muted-foreground"><span>Showing {sorted.length ? currentPage * 5 + 1 : 0}–{Math.min(currentPage * 5 + 5, sorted.length)} of {sorted.length} results<span className="ml-3 hidden sm:inline">· {query.title}</span></span><div className="flex items-center gap-2"><span className="mr-2 flex items-center gap-1.5"><Database className="size-3" />{'source' in query ? 'Live result · sample database' : 'Sample data'}</span><Button variant="outline" size="icon" className="size-6" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} aria-label="Previous results page"><ChevronLeft /></Button><span>{currentPage + 1}</span><Button variant="outline" size="icon" className="size-6" disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)} aria-label="Next results page"><ChevronRight /></Button></div></div></section>;
}

export function QueryWorkspace({ mode = 'full' }: { mode?: 'full' | 'sql' }) {
  const [query, setQuery] = useState<SampleQuery | ApiChatResult>(sampleQueries[0]);
  return <div className="space-y-5">{mode === 'full' ? <QuestionInput onSelect={setQuery} onLive={setQuery} /> : <div className="flex flex-wrap items-center justify-between gap-3"><label htmlFor="sample-query" className="text-xs font-medium">Sample query</label><select id="sample-query" className="h-10 max-w-full rounded-md border border-input bg-card px-3 text-xs" value={query.id} onChange={e => { const selected = sampleQueries.find(q => q.id === e.target.value); if (selected) setQuery(selected); }}>{sampleQueries.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}</select></div>}{'source' in query && query.explanation && <section className="panel p-5 text-xs leading-relaxed"><h2 className="mb-2 text-sm font-semibold">Explanation</h2>{query.explanation}</section>}<SqlViewer query={query} /><ResultsTable key={query.id} query={query} /></div>;
}