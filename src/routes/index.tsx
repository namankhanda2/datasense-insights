import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { PageHeading } from '@/components/page-heading';
import { KpiCards } from '@/components/kpi-cards';
import { AnalyticsCharts } from '@/components/analytics-charts';
import { QueryWorkspace } from '@/components/query-workspace';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Overview — DataSense AI' }, { name: 'description', content: 'Explore revenue, profit, sales trends and sample query results in DataSense AI.' }, { property: 'og:title', content: 'Overview — DataSense AI' }, { property: 'og:description', content: 'Your business performance at a glance, with clearly labeled sample analytics.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Index,
});
function Index() {
  const [period, setPeriod] = useState('year');
  return <><PageHeading title="Business overview" subtitle="A clear view of your performance. Every number, in perspective." period={period} onPeriodChange={setPeriod} exportable /><div className="space-y-5"><KpiCards period={period} /><AnalyticsCharts period={period} /><QueryWorkspace /></div></>;
}
