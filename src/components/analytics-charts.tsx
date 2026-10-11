import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAnalytics } from '@/hooks/use-analytics';
import { currency } from '@/lib/sample-data';

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value?: number; payload?: { category?: string } }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><p className="mb-1 text-muted-foreground">{payload[0]?.payload?.category ?? label}</p><p className="font-semibold">{currency(payload[0]?.value ?? 0)}</p></div>;
}

function niceMax(max: number): number {
  if (max <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(max));
  const n = max / mag;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * mag;
}

function axisTicks(max: number): number[] {
  const top = niceMax(max * 1.05);
  return [0, top / 4, top / 2, (top * 3) / 4, top];
}

function formatAxis(value: number): string {
  if (Math.abs(value) >= 1000) return `$${Math.round(value / 1000)}k`;
  return `$${Math.round(value)}`;
}

export function AnalyticsCharts({ period = 'year' }: { period?: string }) {
  const { loading, monthly, categories, kpis, changes } = useAnalytics(period);
  if (loading) {
    return (
      <div className="chart-grid">
        <section className="panel p-5"><Skeleton className="h-[280px] w-full" /></section>
        <section className="panel p-5"><Skeleton className="h-[280px] w-full" /></section>
      </div>
    );
  }
  const revenueTicks = axisTicks(Math.max(...monthly.map(row => row.revenue), 1));
  const categoryTicks = axisTicks(Math.max(...categories.map(row => row.revenue), 1));
  const revenueChange = changes.revenue;
  return (
    <div className="chart-grid">
      <section className="panel p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Revenue overview</h2>
            <p className="mt-1 text-xs text-muted-foreground">Monthly revenue performance</p>
          </div>
          <span className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className="size-2 rounded-full bg-chart-1" />Revenue</span>
        </div>
        <div className="my-4 flex items-center gap-3">
          <span className="text-[26px] font-semibold">{currency(kpis.revenue)}</span>
          {revenueChange && (
            <span className={`flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium ${revenueChange.up ? 'bg-success-subtle text-success' : 'bg-destructive/10 text-destructive'}`}>
              {revenueChange.up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
              {revenueChange.text}
            </span>
          )}
          <span className="hidden text-[10px] text-muted-foreground sm:inline">{revenueChange ? 'vs. previous period' : 'Seeded sample database'}</span>
        </div>
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly} margin={{ top: 10, right: 12, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={12} />
              <YAxis tickFormatter={formatAxis} axisLine={false} tickLine={false} tickMargin={8} domain={[0, revenueTicks[4]]} ticks={revenueTicks} />
              <Tooltip content={<ChartTooltip />} />
              <Area isAnimationActive={false} type="monotone" dataKey="revenue" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#revenueFill)" activeDot={{ r: 5, fill: 'var(--chart-1)', stroke: 'var(--card)', strokeWidth: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="panel p-5 pb-3">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-semibold">Sales by category</h2>
            <p className="mt-1 text-xs text-muted-foreground">Revenue distribution across categories</p>
          </div>
          <span className="rounded bg-muted px-2 py-1 text-[10px] text-muted-foreground">2025</span>
        </div>
        <div className="mb-4 mt-5 flex items-center gap-2">
          <span className="text-[26px] font-semibold">{categories.length}</span>
          <span className="text-xs text-muted-foreground">product categories</span>
        </div>
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categories} margin={{ top: 8, right: 0, left: -20, bottom: 0 }} barSize={38}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="category" axisLine={false} tickLine={false} tickMargin={12} tickFormatter={v => v === 'Home & Living' ? 'Home' : v} interval={0} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={formatAxis} domain={[0, categoryTicks[4]]} ticks={categoryTicks} />
              <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.6 }} content={<ChartTooltip />} />
              <Bar isAnimationActive={false} dataKey="revenue" radius={[4, 4, 0, 0]}>
                {categories.map((row, i) => <Cell key={row.category} fill={`var(--chart-${[2, 1, 3, 4, 5][i] ?? 1})`} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
