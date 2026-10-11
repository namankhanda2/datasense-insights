import { useQuery } from '@tanstack/react-query';
import { apiBaseUrl, fetchCategories, fetchOverview, formatMonthLabel, slicePeriod, type CategoryPoint, type MonthlyPoint } from '@/lib/api';
import { categories as sampleCategories, monthlySales, sampleQueries, type SampleQuery } from '@/lib/sample-data';

export type AnalyticsSource = 'sample' | 'api';

export type MetricChange = { text: string; up: boolean } | null;

function toNumber(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function pctChange(current: number, previous: number): MetricChange {
  if (!previous) return null;
  const pct = ((current - previous) / previous) * 100;
  return { text: `${Math.abs(pct).toFixed(1)}%`, up: pct >= 0 };
}

const sampleChanges = {
  revenue: { text: '18.6%', up: true } satisfies NonNullable<MetricChange>,
  profit: { text: '12.8%', up: true } satisfies NonNullable<MetricChange>,
  orders: { text: '9.2%', up: true } satisfies NonNullable<MetricChange>,
  aov: { text: '8.6%', up: true } satisfies NonNullable<MetricChange>,
};

export function useAnalytics(period = 'year') {
  const enabled = Boolean(apiBaseUrl);
  const overviewQuery = useQuery({ queryKey: ['analytics-overview'], queryFn: fetchOverview, enabled, retry: 1, staleTime: 60_000 });
  const categoryQuery = useQuery({ queryKey: ['analytics-categories'], queryFn: fetchCategories, enabled, retry: 1, staleTime: 60_000 });

  const live = Boolean(overviewQuery.data && categoryQuery.data);
  const source: AnalyticsSource = live ? 'api' : 'sample';
  const loading = enabled && (overviewQuery.isLoading || categoryQuery.isLoading);

  const monthlyAll: MonthlyPoint[] = live
    ? overviewQuery.data!.monthly.map(row => ({
        month: formatMonthLabel(row.month),
        revenue: toNumber(row.revenue),
        profit: toNumber(row.profit),
        orders: toNumber(row.orders),
      }))
    : monthlySales;

  const monthly = slicePeriod(monthlyAll, period);
  const prior = period === 'h2' ? monthlyAll.slice(0, 6) : [];
  const categoryRows: CategoryPoint[] = live
    ? categoryQuery.data!.categories.map(row => ({
        category: row.category,
        revenue: toNumber(row.revenue),
        profit: toNumber(row.profit),
        orders: toNumber(row.orders),
      }))
    : sampleCategories;
  const categoryTotal = categoryRows.reduce((sum, row) => sum + row.revenue, 0);
  const categoryReportRows = categoryRows.map(row => ({
    ...row,
    share: categoryTotal ? `${((row.revenue / categoryTotal) * 100).toFixed(1)}%` : '0%',
  }));

  const totals = monthly.reduce(
    (acc, row) => ({ revenue: acc.revenue + row.revenue, profit: acc.profit + row.profit, orders: acc.orders + row.orders }),
    { revenue: 0, profit: 0, orders: 0 },
  );
  const priorTotals = prior.reduce(
    (acc, row) => ({ revenue: acc.revenue + row.revenue, profit: acc.profit + row.profit, orders: acc.orders + row.orders }),
    { revenue: 0, profit: 0, orders: 0 },
  );
  const aov = totals.orders ? totals.revenue / totals.orders : 0;
  const priorAov = priorTotals.orders ? priorTotals.revenue / priorTotals.orders : 0;

  const changes = source === 'sample'
    ? sampleChanges
    : {
        revenue: pctChange(totals.revenue, priorTotals.revenue),
        profit: pctChange(totals.profit, priorTotals.profit),
        orders: pctChange(totals.orders, priorTotals.orders),
        aov: pctChange(aov, priorAov),
      };

  const reports: Record<string, SampleQuery> = {
    monthly: { ...sampleQueries[1], rows: monthly, ...(live ? { source: 'api' as const } : {}) },
    categories: { ...sampleQueries[0], rows: categoryReportRows, ...(live ? { source: 'api' as const } : {}) },
    products: {
      ...sampleQueries[2],
      rows: live
        ? overviewQuery.data!.top_products.map(row => ({
            product_name: row.product_name,
            category: row.category,
            revenue: toNumber(row.revenue),
            orders: toNumber(row.orders),
          }))
        : sampleQueries[2].rows,
      ...(live ? { source: 'api' as const } : {}),
    },
    regions: {
      ...sampleQueries[3],
      rows: live
        ? overviewQuery.data!.regions.map(row => ({
            region: row.region,
            revenue: toNumber(row.revenue),
            profit: toNumber(row.profit),
            orders: toNumber(row.orders),
          }))
        : sampleQueries[3].rows,
      ...(live ? { source: 'api' as const } : {}),
    },
  };

  return {
    loading,
    error: overviewQuery.error ?? categoryQuery.error,
    source,
    monthly,
    categories: categoryRows,
    kpis: { revenue: totals.revenue, profit: totals.profit, orders: totals.orders, aov },
    changes,
    reports,
  };
}
