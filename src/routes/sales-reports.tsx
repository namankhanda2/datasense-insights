import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { PageHeading } from '@/components/page-heading';
import { KpiCards } from '@/components/kpi-cards';
import { AnalyticsCharts } from '@/components/analytics-charts';
import { ResultsTable } from '@/components/query-workspace';
import { sampleQueries } from '@/lib/sample-data';
import { Button } from '@/components/ui/button';
import { useAnalytics } from '@/hooks/use-analytics';
import { Skeleton } from '@/components/ui/skeleton';

export const Route = createFileRoute('/sales-reports')({
  head: () => ({
    meta: [
      { title: 'Sales Reports — DataSense AI' },
      { name: 'description', content: 'Review sample monthly, category, product and regional sales reports.' },
      { property: 'og:title', content: 'Sales Reports — DataSense AI' },
      { property: 'og:description', content: 'Compare sales across months, categories, products and regions.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: SalesReports,
});

function SalesReports() {
  const [period, setPeriod] = useState('year');
  const [selected, setSelected] = useState('monthly');
  const { loading, reports } = useAnalytics(period);
  const query = reports[selected] ?? sampleQueries[1];
  return (
    <>
      <PageHeading title="Sales reports" subtitle="The details behind your business performance." period={period} onPeriodChange={setPeriod} exportable />
      <div className="space-y-5">
        <KpiCards period={period} />
        <AnalyticsCharts period={period} />
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sales report type">
          {sampleQueries.map(q => (
            <Button key={q.id} role="tab" aria-selected={selected === q.id} variant={selected === q.id ? 'default' : 'outline'} className="text-xs" onClick={() => setSelected(q.id)}>
              {q.id === 'categories' ? 'Categories' : q.id === 'monthly' ? 'Monthly sales' : q.id === 'products' ? 'Top products' : 'Regions'}
            </Button>
          ))}
        </div>
        {loading ? <section className="panel p-5"><Skeleton className="h-48 w-full" /></section> : <ResultsTable key={`${selected}-${period}-${query.rows.length}`} query={query} />}
      </div>
    </>
  );
}
