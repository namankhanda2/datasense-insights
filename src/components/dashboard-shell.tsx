import { useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { LayoutDashboard, MessageSquareText, Code2, ChartNoAxesCombined, Settings2, PanelLeftClose, PanelLeftOpen, ChevronRight, Database, ArrowUpRight, CircleHelp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiBaseUrl } from '@/lib/api';

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/ask-your-data', label: 'Ask Your Data', icon: MessageSquareText },
  { to: '/sql-explorer', label: 'SQL Explorer', icon: Code2 },
  { to: '/sales-reports', label: 'Sales Reports', icon: ChartNoAxesCombined },
  { to: '/settings', label: 'Settings', icon: Settings2 },
] as const;

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [help, setHelp] = useState(false);
  const pathname = useRouterState({ select: state => state.location.pathname });
  const active = navigation.find(item => item.to === pathname) ?? navigation[0];
  return <div className="dashboard-shell">
    <aside className={`app-sidebar bg-sidebar text-sidebar-foreground ${collapsed ? 'is-collapsed' : ''}`}>
      <Link to="/" className="flex h-[76px] shrink-0 items-center gap-2.5 px-6 max-sm:px-3.5" aria-label="DataSense AI home">
        <div className="brand-symbol shrink-0"><span /><span /><span /></div>
        {!collapsed && <div className="sidebar-label flex items-center gap-1.5"><span className="text-lg font-bold text-sidebar-primary-foreground">DataSense</span><span className="rounded border border-sidebar-primary/30 bg-sidebar-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-sidebar-primary">AI</span></div>}
      </Link>
      <div className="mx-4 mb-7 border-b border-sidebar-border pb-5">
        <div className="flex items-center gap-2.5 rounded-md border border-sidebar-border px-3 py-2.5 max-sm:px-1.5"><div className="flex size-7 shrink-0 items-center justify-center rounded bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">AC</div>{!collapsed && <div className="sidebar-label min-w-0 flex-1"><p className="text-xs font-medium text-sidebar-accent-foreground">Acme Analytics</p><p className="mt-0.5 text-[10px]">Sample workspace</p></div>}</div>
      </div>
      {!collapsed && <p className="sidebar-label mb-3 px-6 text-[10px] font-medium tracking-[0.12em]">WORKSPACE</p>}
      <nav className="space-y-1.5 px-3 max-sm:px-2">
        {navigation.map(item => <Button key={item.to} asChild variant="nav" className="h-11 w-full justify-start px-3" data-active={pathname === item.to} title={item.label}><Link to={item.to}><item.icon className="size-[18px]" />{!collapsed && <span className="sidebar-label ml-1 text-[13px]">{item.label}</span>}{pathname === item.to && !collapsed && <span className="sidebar-label ml-auto size-1.5 rounded-full bg-sidebar-primary" />}</Link></Button>)}
      </nav>
      <div className="mt-auto px-4 pb-5">
        {!collapsed && <div className="sidebar-label mb-5 rounded-md border border-sidebar-border bg-sidebar-accent/35 p-3.5"><div className="mb-2 flex items-center gap-2 text-xs font-medium text-sidebar-accent-foreground"><Database className="size-3.5 text-sidebar-primary" />Demo environment</div><p className="text-[11px] leading-relaxed">{apiBaseUrl ? <>Backend: {apiBaseUrl}<br />Analytics load from FastAPI when reachable.</> : <>Exploring sample data.<br />No live source connected.</>}</p><Button asChild variant="nav" size="sm" className="mt-2 h-7 w-full justify-between p-0 text-sidebar-primary"><Link to="/settings">Connection settings<ArrowUpRight /></Link></Button></div>}
        <div className="flex items-center gap-2.5 border-t border-sidebar-border pt-4"><div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">JD</div>{!collapsed && <div className="sidebar-label"><p className="text-xs font-medium text-sidebar-accent-foreground">Jordan Davis</p><p className="mt-0.5 text-[10px]">Demo profile</p></div>}</div>
      </div>
    </aside>
    <div className={`dashboard-body ${collapsed ? 'is-collapsed' : ''}`}>
      <header className="flex h-[76px] items-center justify-between gap-3 border-b border-border bg-card px-8 max-sm:px-3">
        <div className="flex items-center gap-3"><Button size="icon" variant="ghost" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} title={collapsed ? 'Expand navigation' : 'Collapse navigation'}>{collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}</Button><span className="hidden text-xs text-muted-foreground sm:inline">Workspace</span><ChevronRight className="hidden size-3 text-muted-foreground sm:block" /><span className="text-xs font-medium">{active.label}</span></div>
        <div className="flex items-center gap-4"><span className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><span className={`size-1.5 rounded-full ${apiBaseUrl ? 'bg-success' : 'bg-warning'}`} />{apiBaseUrl ? 'API connected' : 'Sample data mode'}</span><div className="relative"><Button variant="ghost" size="icon" title="About this workspace" aria-label="About this workspace" onClick={() => setHelp(!help)}><CircleHelp className="text-muted-foreground" /></Button>{help && <div role="status" className="panel absolute right-0 top-12 z-50 w-64 p-4 text-xs leading-relaxed">{apiBaseUrl ? 'KPIs and charts load from the FastAPI analytics endpoints. Natural-language questions call /api/chat; Groq runs only on the server.' : 'DataSense AI demo workspace. All figures and query results are precomputed sample data until VITE_API_BASE_URL is set.'}</div>}</div><div className="h-5 border-l border-border" /><span className="flex size-8 items-center justify-center rounded-full bg-info-subtle text-xs font-semibold text-info">JD</span></div>
      </header>
      <main className="page-content page-enter" key={pathname}>{children}</main>
      <footer className="mx-8 flex flex-wrap items-center justify-between gap-2 border-t border-border py-5 text-[11px] text-muted-foreground max-sm:mx-3"><span>© 2026 DataSense AI</span><span className="flex items-center gap-1.5"><Database className="size-3" />Sample dataset · USD · Jan–Dec 2025</span></footer>
    </div>
  </div>;
}