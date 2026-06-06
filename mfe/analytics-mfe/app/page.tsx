'use client';

import React, { useState } from 'react';
import { TrendingUp, TrendingDown, ShoppingCart, Users, DollarSign, BarChart3, Calendar, Download, ArrowUpRight } from 'lucide-react';

const KPI = [
  { label: 'Виручка (травень)',  value: '₴ 1 240 500', delta: '+12.4%', positive: true,  icon: DollarSign,  color: '#16a34a', bg: '#f0fdf4', prev: '₴ 1 103 900' },
  { label: 'Замовлення',         value: '847',           delta: '+8.1%',  positive: true,  icon: ShoppingCart,color: '#2563eb', bg: '#eff6ff', prev: '783 замовлення' },
  { label: 'Середній чек',       value: '₴ 1 465',      delta: '-2.3%',  positive: false, icon: TrendingDown,color: '#d97706', bg: '#fffbeb', prev: '₴ 1 499' },
  { label: 'Активних клієнтів',  value: '312',           delta: '+5.6%',  positive: true,  icon: Users,       color: '#7c3aed', bg: '#f5f3ff', prev: '296 клієнтів' },
];

const MONTHLY = [
  { month: 'Груд 23', revenue: 890000,  orders: 620 },
  { month: 'Січ 24',  revenue: 740000,  orders: 510 },
  { month: 'Лют 24',  revenue: 820000,  orders: 580 },
  { month: 'Бер 24',  revenue: 1050000, orders: 720 },
  { month: 'Кві 24',  revenue: 1103900, orders: 783 },
  { month: 'Тра 24',  revenue: 1240500, orders: 847 },
];

const TOP_PRODUCTS = [
  { name: 'Моторна олива Mobil 5W-30 (4L)',    sku: 'OIL-5W30-4L',  revenue: 124000, units: 248, growth: '+18%' },
  { name: 'Гальмівні колодки перед. (к-т)',    sku: 'BRK-PAD-002',  revenue: 93000,  units: 186, growth: '+7%'  },
  { name: 'Повітряний фільтр Mann C 28 050',   sku: 'FLT-AIR-002',  revenue: 46200,  units: 154, growth: '+12%' },
  { name: 'Свічки запалювання NGK (к-т 4)',    sku: 'SPK-SET-004',  revenue: 39600,  units: 132, growth: '-3%'  },
  { name: 'Антифриз Febi G12+ (5L)',            sku: 'CLT-G12-5L',   revenue: 36300,  units: 121, growth: '+22%' },
];

const TOP_CLIENTS = [
  { name: 'ТОВ «АвтоДілер»',         orders: 42, amount: 234500, share: 18.9 },
  { name: 'Автосервіс «Мотор»',       orders: 38, amount: 198200, share: 15.9 },
  { name: 'СТО «Фенікс»',            orders: 31, amount: 167900, share: 13.5 },
  { name: 'Автосервіс «Гараж Плюс»', orders: 27, amount: 143600, share: 11.6 },
  { name: 'ТОВ «Автотехніка»',       orders: 22, amount: 118300, share: 9.5  },
];

const maxRevenue = Math.max(...MONTHLY.map(m => m.revenue));

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('month');
  const [tab, setTab] = useState<'products'|'clients'>('products');

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <BarChart3 style={{ color: '#7c3aed', width: 22, height: 22 }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Аналітика та звіти</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {['week', 'month', 'quarter', 'year'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{ padding: '6px 14px', border: '1px solid', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
                borderColor: period === p ? '#7c3aed' : '#e2e8f0', background: period === p ? '#f5f3ff' : 'white', color: period === p ? '#7c3aed' : '#64748b' }}
            >
              {{ week: 'Тиждень', month: 'Місяць', quarter: 'Квартал', year: 'Рік' }[p]}
            </button>
          ))}
          <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 14px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: '0.8rem', color: '#64748b' }}>
            <Download style={{ width: 14, height: 14 }} /> Звіт PDF
          </button>
        </div>
      </div>

      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {KPI.map(k => {
            const Icon = k.icon;
            return (
              <div key={k.label} style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>{k.label}</p>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: k.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon style={{ width: 18, height: 18, color: k.color }} />
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.5px' }}>{k.value}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {k.positive ? <TrendingUp style={{ width: 14, height: 14, color: '#16a34a' }} /> : <TrendingDown style={{ width: 14, height: 14, color: '#dc2626' }} />}
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: k.positive ? '#16a34a' : '#dc2626' }}>{k.delta}</span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{k.prev}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Revenue Chart */}
        <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Динаміка виручки</h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>Останні 6 місяців, тис. грн</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 3, background: '#7c3aed', borderRadius: 2 }} />
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Виручка</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 3, background: '#a3e635', borderRadius: 2 }} />
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Замовлення</span>
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: 180 }}>
            {MONTHLY.map((m, i) => {
              const height = Math.round((m.revenue / maxRevenue) * 160);
              const isLast = i === MONTHLY.length - 1;
              return (
                <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>₴{Math.round(m.revenue/1000)}K</span>
                  <div
                    style={{
                      width: '100%', height, borderRadius: '6px 6px 0 0',
                      background: isLast ? 'linear-gradient(180deg, #7c3aed, #a78bfa)' : '#e0e7ff',
                      transition: 'height 0.3s', cursor: 'pointer', position: 'relative',
                    }}
                    title={`${m.month}: ₴${m.revenue.toLocaleString()}`}
                  />
                  <span style={{ fontSize: '0.7rem', color: isLast ? '#7c3aed' : '#94a3b8', fontWeight: isLast ? 700 : 400 }}>{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tables */}
        <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0' }}>
            {([['products', 'Топ товари'], ['clients', 'Топ клієнти']] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                style={{ padding: '1rem 1.5rem', border: 'none', borderBottom: tab === key ? '2px solid #7c3aed' : '2px solid transparent', background: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: tab === key ? 700 : 400, color: tab === key ? '#7c3aed' : '#64748b' }}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'products' ? (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['#', 'Товар', 'Артикул', 'Продажів (шт)', 'Виручка', 'Ріст'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TOP_PRODUCTS.map((p, i) => (
                  <tr key={p.sku} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span style={{ width: 24, height: 24, borderRadius: 6, background: '#ede9fe', color: '#7c3aed', fontWeight: 700, fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{i+1}</span>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 600, fontSize: '0.875rem' }}>{p.name}</td>
                    <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', fontSize: '0.78rem', color: '#94a3b8' }}>{p.sku}</td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{p.units}</td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>₴ {p.revenue.toLocaleString()}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', fontWeight: 700, color: p.growth.startsWith('+') ? '#16a34a' : '#dc2626' }}>
                        {p.growth.startsWith('+') ? <TrendingUp style={{ width: 13, height: 13 }} /> : <TrendingDown style={{ width: 13, height: 13 }} />}
                        {p.growth}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['#', 'Клієнт', 'Замовлень', 'Сума', 'Частка (%)', ''].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TOP_CLIENTS.map((c, i) => (
                  <tr key={c.name} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span style={{ width: 24, height: 24, borderRadius: 6, background: '#ede9fe', color: '#7c3aed', fontWeight: 700, fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{i+1}</span>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{c.name}</td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{c.orders}</td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>₴ {c.amount.toLocaleString()}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                          <div style={{ width: `${c.share}%`, height: '100%', background: '#7c3aed', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151' }}>{c.share}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <button style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', border: '1px solid #e2e8f0', borderRadius: 6, background: 'white', cursor: 'pointer', fontSize: '0.75rem', color: '#64748b' }}>
                        <ArrowUpRight style={{ width: 12, height: 12 }} /> Профіль
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
