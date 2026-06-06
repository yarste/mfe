'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  FileText,
  Newspaper,
  Car,
  Users,
  User,
  Bell,
  Search,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  RefreshCcw,
  Building2,
  Star,
  Zap,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';

// ─── Navigation ────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/', active: true },
  { icon: Package,         label: 'Catalog',   href: '/catalog',   port: 3001 },
  { icon: ShoppingCart,    label: 'Orders',    href: '/orders',    port: 3002 },
  { icon: BarChart3,       label: 'Analytics', href: '/analytics', port: 3003 },
  { icon: FileText,        label: 'Documents', href: '/documents', port: 3004 },
  { icon: Newspaper,       label: 'Content',   href: '/content',   port: 3005 },
  { icon: Car,             label: 'Garage',    href: '/garage',    port: 3006 },
  { icon: Users,           label: 'Manager',   href: '/manager',   port: 3007 },
  { icon: User,            label: 'Profile',   href: '/profile',   port: 3008 },
];

const KPI_DATA = [
  {
    label: 'Виручка (травень)',
    value: '₴ 1 240 500',
    delta: '+12.4%',
    positive: true,
    sub: 'vs квітень: ₴ 1 103 900',
    icon: TrendingUp,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
  },
  {
    label: 'Замовлення',
    value: '847',
    delta: '+8.1%',
    positive: true,
    sub: 'vs квітень: 783',
    icon: ShoppingCart,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
  },
  {
    label: 'Середній чек',
    value: '₴ 1 465',
    delta: '-2.3%',
    positive: false,
    sub: 'vs квітень: ₴ 1 499',
    icon: TrendingDown,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
  },
  {
    label: 'Активних клієнтів',
    value: '312',
    delta: '+5.6%',
    positive: true,
    sub: 'Нових цього місяця: 24',
    icon: Building2,
    color: 'text-purple-500',
    bg: 'bg-purple-50',
  },
];

const RECENT_ORDERS = [
  { id: 'ORD-2024-2891', client: 'Автосервіс «Мотор»',       amount: '₴ 42 750', status: 'delivered',  date: '28.05',  items: 18 },
  { id: 'ORD-2024-2890', client: 'СТО «Фенікс»',             amount: '₴ 18 300', status: 'shipped',    date: '27.05',  items: 7  },
  { id: 'ORD-2024-2889', client: 'ТОВ «АвтоДілер»',          amount: '₴ 95 120', status: 'processing', date: '27.05',  items: 34 },
  { id: 'ORD-2024-2888', client: 'ФОП Петренко О.М.',         amount: '₴  8 500', status: 'pending',    date: '26.05',  items: 4  },
  { id: 'ORD-2024-2887', client: 'Автосервіс «Гараж Плюс»',  amount: '₴ 23 400', status: 'delivered',  date: '25.05',  items: 12 },
];

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  delivered:  { label: 'Доставлено',   color: 'text-emerald-600 bg-emerald-50 border-emerald-200', icon: CheckCircle2 },
  shipped:    { label: 'Відправлено',  color: 'text-blue-600    bg-blue-50    border-blue-200',    icon: Truck        },
  processing: { label: 'Обробляється', color: 'text-amber-600   bg-amber-50   border-amber-200',   icon: RefreshCcw   },
  pending:    { label: 'Очікує',       color: 'text-slate-600   bg-slate-50   border-slate-200',   icon: Clock        },
  cancelled:  { label: 'Скасовано',    color: 'text-red-600     bg-red-50     border-red-200',     icon: AlertCircle  },
};

const TOP_PRODUCTS = [
  { name: 'Моторна олива 5W-30 (4L)', sku: 'OIL-5W30-4L', sold: 248, revenue: '₴ 124 000', stock: 85  },
  { name: 'Гальмівні колодки перед. (к-т)', sku: 'BRK-FRT-001', sold: 186, revenue: '₴ 93 000',  stock: 42  },
  { name: 'Повітряний фільтр універс.', sku: 'FLT-AIR-002', sold: 154, revenue: '₴ 46 200',  stock: 130 },
  { name: 'Свічки запалювання (к-т 4)', sku: 'SPK-SET-004', sold: 132, revenue: '₴ 39 600',  stock: 67  },
  { name: 'Антифриз G12+ (5L)',          sku: 'CLT-G12-5L',  sold: 121, revenue: '₴ 36 300',  stock: 200 },
];

const ALERTS = [
  { type: 'warning', text: '3 товари закінчуються на складі', link: '/catalog?filter=low-stock' },
  { type: 'info',    text: 'Нове замовлення від ТОВ «АвтоДілер» очікує підтвердження', link: '/orders' },
  { type: 'success', text: 'Синхронізація прайс-листа завершена успішно', link: '/catalog' },
];

// ─── Components ─────────────────────────────────────────────────────────────

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-30 w-64
          flex flex-col
          bg-[hsl(var(--sidebar-background))] text-[hsl(var(--sidebar-foreground))]
          border-r border-[hsl(var(--sidebar-border))]
          transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-[hsl(var(--sidebar-border))]">
          <div className="w-8 h-8 rounded-lg bg-[hsl(var(--sidebar-primary))] flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-sm text-white">AutoParts B2B</p>
            <p className="text-xs text-[hsl(var(--sidebar-foreground))] opacity-60">Distribution Platform</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={onClose}>
            <X className="w-4 h-4 opacity-60" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.port ? `http://localhost:${item.port}` : item.href}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-all duration-150 group
                ${item.active
                  ? 'bg-[hsl(var(--sidebar-primary))] text-white shadow-sm'
                  : 'text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] hover:text-white'
                }
              `}
            >
              <item.icon className={`w-4 h-4 flex-shrink-0 ${item.active ? 'text-white' : 'opacity-70 group-hover:opacity-100'}`} />
              {item.label}
              {item.port && (
                <span className="ml-auto text-[10px] opacity-40 font-mono">:{item.port}</span>
              )}
            </Link>
          ))}
        </nav>

        {/* Bottom user panel */}
        <div className="p-4 border-t border-[hsl(var(--sidebar-border))]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[hsl(var(--sidebar-primary))] flex items-center justify-center text-white text-sm font-bold">
              АМ
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">Андрій Мельник</p>
              <p className="text-xs opacity-50 truncate">Менеджер з продажів</p>
            </div>
            <ShieldCheck className="w-4 h-4 opacity-40" />
          </div>
        </div>
      </aside>
    </>
  );
}

function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="h-14 border-b border-border flex items-center gap-4 px-4 bg-card sticky top-0 z-10">
      <button
        className="lg:hidden p-1.5 rounded-md hover:bg-accent"
        onClick={onMenuClick}
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Пошук замовлень, клієнтів, товарів…"
          className="w-full pl-9 pr-4 py-1.5 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring transition-all"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Alerts */}
        <button className="relative p-2 rounded-lg hover:bg-accent transition-colors">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-1 ring-card" />
        </button>

        {/* Org selector */}
        <button className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg border border-border hover:bg-accent text-sm transition-colors">
          <Building2 className="w-4 h-4 text-muted-foreground" />
          <span className="font-medium">ТОВ «АвтоХолдинг»</span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      </div>
    </header>
  );
}

function KPICard({ kpi }: { kpi: typeof KPI_DATA[0] }) {
  return (
    <div className="bg-card rounded-xl border border-border p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted-foreground font-medium">{kpi.label}</p>
        <div className={`w-9 h-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>
          <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight">{kpi.value}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-sm font-semibold ${kpi.positive ? 'text-emerald-600' : 'text-red-500'}`}>
            {kpi.delta}
          </span>
          <span className="text-xs text-muted-foreground">{kpi.sub}</span>
        </div>
      </div>
    </div>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] || STATUS_MAP.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${s.color}`}>
      <s.icon className="w-3 h-3" />
      {s.label}
    </span>
  );
}

function AlertBanner({ alert }: { alert: typeof ALERTS[0] }) {
  const styles = {
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    info:    'bg-blue-50  border-blue-200  text-blue-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  };
  const icons = {
    warning: '⚠️',
    info:    'ℹ️',
    success: '✅',
  };
  return (
    <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm ${styles[alert.type as keyof typeof styles]}`}>
      <span>{icons[alert.type as keyof typeof icons]}</span>
      <span className="flex-1">{alert.text}</span>
      <Link href={alert.link} className="font-semibold underline-offset-2 hover:underline flex items-center gap-1">
        Детальніше <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────

export default function B2BDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin">
          {/* Page Title */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Дашборд</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Травень 2024 — Огляд бізнес-показників</p>
          </div>

          {/* Alerts */}
          {ALERTS.length > 0 && (
            <div className="space-y-2">
              {ALERTS.map((a, i) => <AlertBanner key={i} alert={a} />)}
            </div>
          )}

          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {KPI_DATA.map((kpi) => <KPICard key={kpi.label} kpi={kpi} />)}
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Recent Orders */}
            <div className="xl:col-span-2 bg-card rounded-xl border border-border overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="font-semibold">Останні замовлення</h2>
                <Link
                  href="http://localhost:3002"
                  className="text-sm text-primary font-medium flex items-center gap-1 hover:underline"
                >
                  Всі замовлення <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left px-5 py-3 text-muted-foreground font-medium">Замовлення</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Клієнт</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden sm:table-cell">Позицій</th>
                      <th className="text-right px-4 py-3 text-muted-foreground font-medium">Сума</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-medium">Статус</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {RECENT_ORDERS.map((order) => (
                      <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="font-mono font-semibold text-primary text-xs">{order.id}</span>
                          <p className="text-xs text-muted-foreground mt-0.5">{order.date}</p>
                        </td>
                        <td className="px-4 py-3.5 font-medium">{order.client}</td>
                        <td className="px-4 py-3.5 text-muted-foreground hidden sm:table-cell">{order.items} поз.</td>
                        <td className="px-4 py-3.5 text-right font-semibold">{order.amount}</td>
                        <td className="px-4 py-3.5 text-center">
                          <OrderStatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="font-semibold">Топ товари</h2>
                <Link href="http://localhost:3001" className="text-sm text-primary font-medium flex items-center gap-1 hover:underline">
                  Каталог <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-border">
                {TOP_PRODUCTS.map((p, i) => (
                  <div key={p.sku} className="flex items-start gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors">
                    <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-snug truncate">{p.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground font-mono">{p.sku}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{p.sold} шт.</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-semibold">{p.revenue}</p>
                      <p className="text-xs text-muted-foreground">залишок: {p.stock}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Access MFEs */}
          <div>
            <h2 className="font-semibold mb-3">Швидкий доступ</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {NAV_ITEMS.filter(n => n.port).map((item) => (
                <Link
                  key={item.href}
                  href={`http://localhost:${item.port}`}
                  className="flex flex-col items-center gap-2 p-4 bg-card rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-xs font-medium text-center leading-tight">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Revenue Sparkline Placeholder */}
          <div className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold">Динаміка виручки</h2>
                <p className="text-sm text-muted-foreground">Останні 30 днів</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-3 h-0.5 bg-primary rounded-full inline-block" />
                  Виручка 2024
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-3 h-0.5 bg-muted-foreground/40 rounded-full inline-block" />
                  Виручка 2023
                </div>
              </div>
            </div>
            {/* SVG Sparkline */}
            <div className="relative h-48 w-full">
              <svg viewBox="0 0 700 160" className="w-full h-full" preserveAspectRatio="none">
                {/* Grid lines */}
                {[0, 1, 2, 3, 4].map((i) => (
                  <line
                    key={i}
                    x1="0" y1={i * 40} x2="700" y2={i * 40}
                    stroke="hsl(220 13% 90%)"
                    strokeWidth="1"
                  />
                ))}
                {/* 2023 area (gray) */}
                <path
                  d="M0,120 C50,115 100,110 150,108 C200,106 250,100 300,95 C350,90 400,88 450,85 C500,82 550,80 600,78 C630,76 665,75 700,74"
                  fill="none"
                  stroke="hsl(220 9% 46% / 0.3)"
                  strokeWidth="2"
                  strokeDasharray="5,3"
                />
                {/* 2024 area */}
                <path
                  d="M0,140 C50,135 100,125 150,118 C200,110 250,90 300,85 C350,80 380,60 420,55 C460,50 500,45 550,40 C580,37 640,35 700,30 L700,160 L0,160 Z"
                  fill="hsl(221 83% 53% / 0.08)"
                />
                <path
                  d="M0,140 C50,135 100,125 150,118 C200,110 250,90 300,85 C350,80 380,60 420,55 C460,50 500,45 550,40 C580,37 640,35 700,30"
                  fill="none"
                  stroke="hsl(221 83% 53%)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {/* Data points */}
                {[[0,140],[150,118],[300,85],[420,55],[550,40],[700,30]].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="4" fill="hsl(221 83% 53%)" stroke="white" strokeWidth="2" />
                ))}
              </svg>
              {/* Y-axis labels */}
              <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-muted-foreground pointer-events-none">
                <span>₴ 2M</span>
                <span>₴ 1.5M</span>
                <span>₴ 1M</span>
                <span>₴ 500K</span>
                <span>₴ 0</span>
              </div>
            </div>
            {/* X-axis months */}
            <div className="flex justify-between text-xs text-muted-foreground mt-2 px-4">
              {['1 трав', '5 трав', '10 трав', '15 трав', '20 трав', '25 трав', '28 трав'].map(m => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
