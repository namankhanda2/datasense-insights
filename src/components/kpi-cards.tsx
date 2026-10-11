import { DollarSign, TrendingUp, ShoppingBag, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAnalytics, type MetricChange } from '@/hooks/use-analytics';
import { currency, number } from '@/lib/sample-data';

function ChangeLine({ change }: { change: MetricChange }) {
  if (!change) return <span className="text-[10px] text-muted-foreground">No prior-period comparison</span>;
  const Icon = change.up ? ArrowUpRight : ArrowDownRight;
  return (
    <div className={`flex items-center gap-1 text-[10px] ${change.up ? 'text-success' : 'text-destructive'}`}>
      <Icon className="size-3" />
      <span className="font-medium">{change.text}</span>
      <span className="ml-1 text-muted-foreground">vs. previous period</span>
    </div>
  );
}

export function KpiCards({ period = 'year' }: { period?: string }) {
  const { loading, kpis, changes } = useAnalytics(period);
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {['revenue', 'profit', 'orders', 'aov'].map(key => (
          <section className="panel p-5" key={key}><Skeleton className="h-24 w-full" /></section>
        ))}
      </div>
    );
  }
  const cards = [
    { label: 'Total Revenue', value: currency(kpis.revenue), change: changes.revenue, icon: DollarSign, className: 'bg-success-subtle text-success', trend: '72,78 72,72 84,74 95,60 105,64 115,48 126,50 137,34' },
    { label: 'Total Profit', value: currency(kpis.profit), change: changes.profit, icon: TrendingUp, className: 'bg-info-subtle text-info', trend: '72,77 82,66 93,70 104,53 115,59 126,42 137,38' },
    { label: 'Total Orders', value: number(kpis.orders), change: changes.orders, icon: ShoppingBag, className: 'bg-warning-subtle text-warning', trend: '72,75 83,67 94,71 105,58 116,61 127,48 137,42' },
    { label: 'Average Order Value', value: currency(kpis.aov), change: changes.aov, icon: Wallet, className: 'bg-success-subtle text-success', trend: '72,78 84,70 95,74 106,58 117,62 127,47 137,38' },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
      {cards.map(card => (
        <section className="panel relative p-5" key={card.label}>
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{card.label}</span>
            <span className={`flex size-8 items-center justify-center rounded-md ${card.className}`}><card.icon className="size-4" /></span>
          </div>
          <p className="text-[27px] font-semibold leading-none">{card.value}</p>
          <div className="mt-4"><ChangeLine change={card.change} /></div>
          <svg aria-hidden="true" viewBox="65 25 80 65" className="absolute bottom-4 right-3 h-12 w-[65px] text-success"><polyline points={card.trend} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        </section>
      ))}
    </div>
  );
}
