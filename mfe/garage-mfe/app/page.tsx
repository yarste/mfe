'use client';

import React, { useState } from 'react';
import { Car, Plus, Search, Wrench, AlertTriangle, CheckCircle2, Clock, ChevronDown, Fuel, Calendar, MapPin } from 'lucide-react';

const VEHICLES = [
  { id: 'V001', plate: 'AA 1234 BB', make: 'Toyota',     model: 'Camry',    year: 2020, vin: 'JT2BF22K2W0117958', mileage: 87400, fuel: 'Бензин',   status: 'ok',      nextService: '2024-07-01', client: 'ТОВ «АвтоДілер»',     color: '#1a3a5c' },
  { id: 'V002', plate: 'KA 5678 CC', make: 'Volkswagen', model: 'Passat',   year: 2019, vin: 'WVWZZZ3CZ12345678', mileage: 124000, fuel: 'Дизель',  status: 'service', nextService: '2024-06-01', client: 'Автосервіс «Мотор»',  color: '#c0c0c0' },
  { id: 'V003', plate: 'BH 9012 DD', make: 'BMW',        model: '3 Series', year: 2021, vin: 'WBA8E9C53GK123456', mileage: 56200,  fuel: 'Бензин',  status: 'ok',      nextService: '2024-09-15', client: 'ФОП Петренко О.М.',    color: '#0f172a' },
  { id: 'V004', plate: 'OA 3456 EE', make: 'Renault',    model: 'Duster',   year: 2018, vin: 'VF1LM000562345678', mileage: 196000, fuel: 'Бензин',  status: 'alert',   nextService: '2024-05-30', client: 'СТО «Фенікс»',         color: '#dc2626' },
  { id: 'V005', plate: 'CE 7890 FF', make: 'Hyundai',    model: 'Tucson',   year: 2022, vin: 'KM8J3CAL5NU123456', mileage: 34800,  fuel: 'Гібрид',  status: 'ok',      nextService: '2024-11-01', client: 'ТОВ «Автотехніка»',   color: '#1e40af' },
  { id: 'V006', plate: 'LV 2345 GG', make: 'Ford',       model: 'Transit',  year: 2017, vin: '1FBNE3BL7DDA12345', mileage: 287000, fuel: 'Дизель',  status: 'alert',   nextService: '2024-06-10', client: 'Автосервіс «Гараж Плюс»', color: '#ffffff' },
];

const SERVICE_HISTORY = [
  { vehicle: 'V001', date: '2024-02-15', type: 'ТО', description: 'Заміна мастила та фільтрів', cost: 2800, mileage: 80000 },
  { vehicle: 'V002', date: '2024-01-20', type: 'Ремонт', description: 'Заміна гальмівних дисків', cost: 5600, mileage: 118000 },
  { vehicle: 'V003', date: '2024-03-10', type: 'ТО', description: 'Планове ТО — 50 000 км', cost: 3200, mileage: 50000 },
  { vehicle: 'V004', date: '2023-12-05', type: 'Ремонт', description: 'Заміна амортизаторів передніх', cost: 7400, mileage: 188000 },
  { vehicle: 'V001', date: '2023-10-22', type: 'ТО', description: 'Заміна шин (комплект)', cost: 12000, mileage: 75000 },
];

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; icon: React.ComponentType<{ style?: React.CSSProperties }> }> = {
  ok:      { label: 'Справний',     color: '#16a34a', bg: '#f0fdf4', icon: CheckCircle2   },
  service: { label: 'ТО заплановане', color: '#2563eb', bg: '#eff6ff', icon: Wrench       },
  alert:   { label: 'Потребує уваги', color: '#dc2626', bg: '#fef2f2', icon: AlertTriangle },
};

export default function GaragePage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [activeTab, setActiveTab] = useState<'fleet'|'history'>('fleet');

  const filtered = VEHICLES.filter(v => {
    const matchSearch = [v.plate, v.make, v.model, v.client, v.vin].some(f => f.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const selectedVehicle = VEHICLES.find(v => v.id === selected);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Car style={{ color: '#16a34a', width: 22, height: 22 }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Гараж / Автопарк</h1>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', border: 'none', borderRadius: 8, background: '#16a34a', color: 'white', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}
        >
          <Plus style={{ width: 16, height: 16 }} /> Додати авто
        </button>
      </div>

      {/* Stats */}
      <div style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Авто у парку', value: VEHICLES.length, color: '#374151' },
          { label: 'Справних',     value: VEHICLES.filter(v => v.status === 'ok').length,      color: '#16a34a' },
          { label: 'ТО заплановане', value: VEHICLES.filter(v => v.status === 'service').length, color: '#2563eb' },
          { label: 'Потребують уваги', value: VEHICLES.filter(v => v.status === 'alert').length, color: '#dc2626' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 10, padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ padding: '0 1.5rem', display: 'flex', gap: 0, borderBottom: '1px solid #e2e8f0', background: 'white', marginBottom: '0' }}>
        {([['fleet', 'Автопарк'], ['history', 'Історія сервісу']] as const).map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={{ padding: '0.75rem 1.25rem', border: 'none', borderBottom: activeTab === key ? '2px solid #16a34a' : '2px solid transparent', background: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: activeTab === key ? 700 : 400, color: activeTab === key ? '#16a34a' : '#64748b' }}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'fleet' ? (
        <div style={{ padding: '1rem 1.5rem' }}>
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 360 }}>
              <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#94a3b8' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Пошук за номером, маркою, VIN…" style={{ width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            {[['all', 'Всі'], ['ok', 'Справні'], ['service', 'ТО'], ['alert', 'Увага']].map(([val, label]) => (
              <button key={val} onClick={() => setStatusFilter(val)} style={{ padding: '7px 14px', border: '1px solid', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: statusFilter === val ? 600 : 400, borderColor: statusFilter === val ? '#16a34a' : '#e2e8f0', background: statusFilter === val ? '#f0fdf4' : 'white', color: statusFilter === val ? '#16a34a' : '#64748b' }}>{label}</button>
            ))}
          </div>

          {/* Vehicle Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {filtered.map(v => {
              const s = STATUS_CFG[v.status];
              const StatusIcon = s.icon;
              const isSelected = selected === v.id;
              return (
                <div key={v.id} onClick={() => setSelected(isSelected ? null : v.id)} style={{ background: 'white', borderRadius: 14, border: `2px solid ${isSelected ? '#16a34a' : '#e2e8f0'}`, padding: '1.25rem', cursor: 'pointer', transition: 'all 0.2s', boxShadow: isSelected ? '0 0 0 3px rgba(22,163,74,0.15)' : 'none' }}>
                  {/* Car header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 800, fontSize: '1rem' }}>{v.make} {v.model}</p>
                      <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>{v.year} • {v.fuel}</p>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, background: s.bg, color: s.color, fontSize: '0.72rem', fontWeight: 700 }}>
                      <StatusIcon style={{ width: 12, height: 12 }} />
                      {s.label}
                    </span>
                  </div>

                  {/* License plate */}
                  <div style={{ background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: 8, padding: '6px 14px', display: 'inline-block', marginBottom: '0.875rem' }}>
                    <p style={{ margin: 0, fontFamily: 'monospace', fontWeight: 800, fontSize: '1rem', letterSpacing: '2px' }}>{v.plate}</p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.7rem', color: '#94a3b8' }}>Пробіг</p>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem' }}>{v.mileage.toLocaleString()} км</p>
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.7rem', color: '#94a3b8' }}>Наступне ТО</p>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem', color: v.status === 'alert' ? '#dc2626' : '#374151' }}>{v.nextService}</p>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b' }}>👤 {v.client}</p>
                </div>
              );
            })}
          </div>

          {/* Detail Panel */}
          {selectedVehicle && (
            <div style={{ marginTop: '1rem', background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontWeight: 700 }}>{selectedVehicle.make} {selectedVehicle.model} — {selectedVehicle.plate}</h2>
                <button onClick={() => setSelected(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.25rem' }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.875rem', marginBottom: '1rem' }}>
                {[
                  ['VIN', selectedVehicle.vin],
                  ['Рік', String(selectedVehicle.year)],
                  ['Паливо', selectedVehicle.fuel],
                  ['Пробіг', `${selectedVehicle.mileage.toLocaleString()} км`],
                  ['Наступне ТО', selectedVehicle.nextService],
                  ['Клієнт', selectedVehicle.client],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p style={{ margin: 0, fontSize: '0.72rem', color: '#94a3b8', fontWeight: 500 }}>{label}</p>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, fontSize: '0.875rem', fontFamily: label === 'VIN' ? 'monospace' : 'inherit' }}>{value}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['Запланувати ТО', 'Замовити запчастини', 'Звіт про ТО'].map((action, i) => (
                  <button key={action} style={{ padding: '7px 14px', border: '1px solid', borderRadius: 7, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, borderColor: i === 0 ? '#16a34a' : '#e2e8f0', background: i === 0 ? '#16a34a' : 'white', color: i === 0 ? 'white' : '#374151' }}>
                    {action}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ padding: '1rem 1.5rem' }}>
          <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Авто', 'Дата', 'Тип', 'Опис', 'Пробіг км', 'Вартість'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SERVICE_HISTORY.map((h, i) => {
                  const v = VEHICLES.find(v => v.id === h.vehicle);
                  return (
                    <tr key={i} style={{ borderTop: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{v ? `${v.make} ${v.model}` : h.vehicle}</td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: '#64748b' }}>{h.date}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{ background: h.type === 'ТО' ? '#eff6ff' : '#fef2f2', color: h.type === 'ТО' ? '#2563eb' : '#dc2626', padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600 }}>{h.type}</span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem' }}>{h.description}</td>
                      <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', fontSize: '0.85rem' }}>{h.mileage.toLocaleString()}</td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>₴ {h.cost.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontWeight: 700 }}>Додати автомобіль</h2>
              <button onClick={() => setShowAdd(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.5rem', color: '#94a3b8' }}>×</button>
            </div>
            {[
              { label: 'Держ. номер', placeholder: 'AA 0000 BB' },
              { label: 'VIN-код', placeholder: '17-символьний VIN' },
              { label: 'Марка', placeholder: 'Toyota, BMW…' },
              { label: 'Модель', placeholder: 'Camry, 3 Series…' },
              { label: 'Рік', placeholder: '2020' },
              { label: 'Клієнт', placeholder: 'Оберіть клієнта…' },
            ].map(f => (
              <div key={f.label} style={{ marginBottom: '0.875rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>{f.label}</label>
                <input placeholder={f.placeholder} style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontWeight: 600 }}>Скасувати</button>
              <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 8, background: '#16a34a', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Зберегти</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
