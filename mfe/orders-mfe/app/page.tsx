'use client';

import React, { useState } from 'react';
import { Plus, Search, Filter, Download, Eye, ChevronDown, FileText, AlertCircle, CheckCircle2, Clock, Truck, RotateCcw } from 'lucide-react';

const ORDERS = [
  { id: 'ORD-2024-2891', client: 'Автосервіс «Мотор»',      contact: '+38 050 123 4567', amount: 42750, currency: '₴', items: 18, status: 'delivered',  date: '2024-05-28', delivery: 'Нова Пошта №12',  manager: 'Іваненко О.' },
  { id: 'ORD-2024-2890', client: 'СТО «Фенікс»',            contact: '+38 067 234 5678', amount: 18300, currency: '₴', items: 7,  status: 'shipped',    date: '2024-05-27', delivery: 'Justin №5',       manager: 'Петренко В.' },
  { id: 'ORD-2024-2889', client: 'ТОВ «АвтоДілер»',         contact: '+38 044 345 6789', amount: 95120, currency: '₴', items: 34, status: 'processing', date: '2024-05-27', delivery: 'Власний кур\'єр',  manager: 'Іваненко О.' },
  { id: 'ORD-2024-2888', client: 'ФОП Петренко О.М.',        contact: '+38 093 456 7890', amount: 8500,  currency: '₴', items: 4,  status: 'pending',    date: '2024-05-26', delivery: 'Нова Пошта №8',   manager: 'Сидоренко М.' },
  { id: 'ORD-2024-2887', client: 'Автосервіс «Гараж Плюс»', contact: '+38 098 567 8901', amount: 23400, currency: '₴', items: 12, status: 'delivered',  date: '2024-05-25', delivery: 'Укрпошта',        manager: 'Петренко В.' },
  { id: 'ORD-2024-2886', client: 'ТОВ «Автотехніка»',       contact: '+38 063 678 9012', amount: 67800, currency: '₴', items: 28, status: 'cancelled',  date: '2024-05-24', delivery: 'Нова Пошта №3',   manager: 'Сидоренко М.' },
  { id: 'ORD-2024-2885', client: 'СТО «Автоліга»',          contact: '+38 050 789 0123', amount: 31200, currency: '₴', items: 15, status: 'processing', date: '2024-05-24', delivery: 'Justin №2',       manager: 'Іваненко О.' },
  { id: 'ORD-2024-2884', client: 'ФОП Ковальчук С.І.',      contact: '+38 067 890 1234', amount: 5600,  currency: '₴', items: 3,  status: 'shipped',    date: '2024-05-23', delivery: 'Нова Пошта №7',   manager: 'Петренко В.' },
];

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; icon: React.ComponentType<{ style?: React.CSSProperties }> }> = {
  delivered:  { label: 'Доставлено',   color: '#16a34a', bg: '#f0fdf4', icon: CheckCircle2 },
  shipped:    { label: 'Відправлено',  color: '#2563eb', bg: '#eff6ff', icon: Truck        },
  processing: { label: 'Обробляється', color: '#d97706', bg: '#fffbeb', icon: RotateCcw    },
  pending:    { label: 'Очікує',       color: '#6b7280', bg: '#f9fafb', icon: Clock        },
  cancelled:  { label: 'Скасовано',    color: '#dc2626', bg: '#fef2f2', icon: AlertCircle  },
};

const STATUS_TABS = ['Всі', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_LABELS: Record<string, string> = { 'Всі': 'Всі', pending: 'Очікують', processing: 'Обробляються', shipped: 'Відправлені', delivered: 'Доставлені', cancelled: 'Скасовані' };

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Всі');
  const [selected, setSelected] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filtered = ORDERS.filter(o => {
    const matchSearch = o.client.toLowerCase().includes(search.toLowerCase()) || o.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'Всі' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totals = {
    all:        ORDERS.length,
    pending:    ORDERS.filter(o => o.status === 'pending').length,
    processing: ORDERS.filter(o => o.status === 'processing').length,
    shipped:    ORDERS.filter(o => o.status === 'shipped').length,
    delivered:  ORDERS.filter(o => o.status === 'delivered').length,
    cancelled:  ORDERS.filter(o => o.status === 'cancelled').length,
  };

  const selectedOrder = ORDERS.find(o => o.id === selected);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FileText style={{ color: '#3b82f6', width: 22, height: 22 }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Замовлення</h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
        >
          <Plus style={{ width: 16, height: 16 }} /> Нове замовлення
        </button>
      </div>

      {/* Status Tabs */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 1.5rem', display: 'flex', gap: 0, overflowX: 'auto' }}>
        {STATUS_TABS.map(tab => {
          const count = tab === 'Всі' ? totals.all : totals[tab as keyof typeof totals] ?? 0;
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              style={{
                padding: '0.75rem 1rem', border: 'none', borderBottom: active ? '2px solid #3b82f6' : '2px solid transparent',
                background: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: active ? 600 : 400,
                color: active ? '#3b82f6' : '#64748b', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {STATUS_LABELS[tab]}
              <span style={{ background: active ? '#eff6ff' : '#f1f5f9', color: active ? '#3b82f6' : '#94a3b8', padding: '1px 7px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 600 }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + filters */}
      <div style={{ padding: '0.875rem 1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 400 }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#94a3b8' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Пошук за ID або клієнтом…"
            style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: '0.8rem', color: '#64748b' }}>
          <Filter style={{ width: 14, height: 14 }} /> Фільтри
        </button>
        <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: '0.8rem', color: '#64748b' }}>
          <Download style={{ width: 14, height: 14 }} /> Експорт
        </button>
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#64748b' }}>{filtered.length} замовлень</span>
      </div>

      {/* Table */}
      <div style={{ margin: '0 1.5rem 1.5rem', background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                {['ID Замовлення', 'Клієнт', 'Менеджер', 'Позицій', 'Сума', 'Доставка', 'Дата', 'Статус', ''].map(h => (
                  <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => {
                const s = STATUS_CFG[order.status];
                const Icon = s.icon;
                return (
                  <tr
                    key={order.id}
                    style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.1s', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'white')}
                    onClick={() => setSelected(order.id === selected ? null : order.id)}
                  >
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#3b82f6', fontSize: '0.82rem' }}>{order.id}</span>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem' }}>{order.client}</p>
                      <p style={{ margin: '1px 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>{order.contact}</p>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>{order.manager}</td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>{order.items}</td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>₴ {order.amount.toLocaleString()}</td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: '#64748b' }}>{order.delivery}</td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.82rem', color: '#64748b' }}>{order.date}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 999, background: s.bg, color: s.color, fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        <Icon style={{ width: 12, height: 12 }} />
                        {s.label}
                      </span>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <button style={{ padding: '4px 10px', border: '1px solid #e2e8f0', borderRadius: 6, background: 'white', cursor: 'pointer', fontSize: '0.75rem', color: '#64748b' }}>
                        <Eye style={{ width: 13, height: 13 }} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Panel */}
      {selectedOrder && (
        <div style={{ margin: '0 1.5rem 1.5rem', background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Деталі: {selectedOrder.id}</h2>
            <button onClick={() => setSelected(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.25rem' }}>×</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {[
              ['Клієнт', selectedOrder.client],
              ['Контакт', selectedOrder.contact],
              ['Менеджер', selectedOrder.manager],
              ['Позицій', String(selectedOrder.items)],
              ['Сума', `₴ ${selectedOrder.amount.toLocaleString()}`],
              ['Доставка', selectedOrder.delivery],
              ['Дата', selectedOrder.date],
              ['Статус', STATUS_CFG[selectedOrder.status].label],
            ].map(([label, value]) => (
              <div key={label}>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>{label}</p>
                <p style={{ margin: '2px 0 0', fontWeight: 600, fontSize: '0.9rem' }}>{value}</p>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid #f1f5f9' }}>
            {['Редагувати', 'Роздрукувати', 'Додати документ', 'Скасувати'].map((action, i) => (
              <button key={action} style={{
                padding: '7px 14px', border: '1px solid', borderRadius: 7, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
                borderColor: i === 0 ? '#3b82f6' : i === 3 ? '#ef4444' : '#e2e8f0',
                background: i === 0 ? '#3b82f6' : 'white',
                color: i === 0 ? 'white' : i === 3 ? '#ef4444' : '#374151',
              }}>
                {action}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* New Order Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Нове замовлення</h2>
              <button onClick={() => setShowModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.5rem', color: '#94a3b8', lineHeight: 1 }}>×</button>
            </div>
            {[
              { label: 'Клієнт', placeholder: 'Пошук клієнта…' },
              { label: 'Контактний телефон', placeholder: '+38 0XX XXX XXXX' },
              { label: 'Спосіб доставки', placeholder: 'Оберіть…' },
              { label: 'Адреса доставки', placeholder: 'Місто, відділення або адреса' },
              { label: 'Менеджер', placeholder: 'Відповідальний менеджер' },
            ].map(f => (
              <div key={f.label} style={{ marginBottom: '0.875rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>{f.label}</label>
                <input placeholder={f.placeholder} style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontWeight: 600, color: '#374151' }}>Скасувати</button>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 8, background: '#3b82f6', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Створити</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
