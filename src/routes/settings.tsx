import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Database, Unplug, Globe, Building2 } from 'lucide-react';
import { PageHeading } from '@/components/page-heading';
import { apiBaseUrl, fetchHealth } from '@/lib/api';

export const Route = createFileRoute('/settings')({
  head: () => ({
    meta: [
      { title: 'Settings — DataSense AI' },
      { name: 'description', content: 'View the sample workspace settings and FastAPI connection status.' },
      { property: 'og:title', content: 'Settings — DataSense AI' },
      { property: 'og:description', content: 'Data source and workspace information for the DataSense AI demonstration.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Settings,
});

function Settings() {
  const connected = Boolean(apiBaseUrl);
  const health = useQuery({ queryKey: ['health'], queryFn: fetchHealth, enabled: connected, retry: 1, staleTime: 30_000 });
  const live = health.data?.status === 'ok';
  return (
    <>
      <PageHeading title="Settings" subtitle="Your workspace and data connections." />
      <div className="max-w-3xl">
        <section className="border-b border-border pb-8">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold"><Building2 className="size-4 text-primary" />Workspace</h2>
          <dl className="grid grid-cols-[1fr_1.4fr] gap-x-4 gap-y-5 text-xs">
            <dt className="text-muted-foreground">Workspace name</dt><dd className="font-medium">Acme Analytics · Sample workspace</dd>
            <dt className="text-muted-foreground">Currency</dt><dd>US Dollar (USD)</dd>
            <dt className="text-muted-foreground">Reporting period</dt><dd>January–December 2025</dd>
            <dt className="text-muted-foreground">Data mode</dt>
            <dd>
              <span className={`rounded px-2 py-1 ${live ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                {live ? 'Live API · seeded sample database' : 'Sample only'}
              </span>
            </dd>
          </dl>
        </section>
        <section className="border-b border-border py-8">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold"><Database className="size-4 text-primary" />Data sources</h2>
          <div className="panel flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-success-subtle p-2.5 text-success"><Database className="size-5" /></div>
              <div>
                <p className="text-xs font-medium">Sample sales dataset</p>
                <p className="mt-1 text-[11px] text-muted-foreground">12 months · 5 categories · 4 regions</p>
              </div>
            </div>
            <span className="text-[10px] font-medium text-success">{live ? 'Served by FastAPI' : 'Active demo source'}</span>
          </div>
          {!live && (
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Unplug className="size-4" />{connected ? 'Backend URL is set, but /health is not reachable.' : 'No live data source connected'}
            </div>
          )}
        </section>
        <section className="py-8">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold"><Globe className="size-4 text-primary" />API connection</h2>
          <div className="space-y-3 text-xs text-muted-foreground">
            <p>Python FastAPI · {live ? 'Connected' : connected ? 'Configured, unreachable' : 'Not connected'}</p>
            <p>{connected ? `VITE_API_BASE_URL=${apiBaseUrl}` : 'Set VITE_API_BASE_URL to the FastAPI origin (for example http://localhost:8000).'}</p>
            {live && <p>Groq (server-side): {health.data?.ai_configured ? 'configured' : 'not configured — add GROQ_API_KEY to backend/.env'}</p>}
            {health.error && <p className="text-destructive">{health.error instanceof Error ? health.error.message : 'Health check failed.'}</p>}
          </div>
        </section>
      </div>
    </>
  );
}
