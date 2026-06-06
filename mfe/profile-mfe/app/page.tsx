'use client';

import React, { useState } from 'react';
import { User, Edit, Camera, Bell, Shield, Globe, CreditCard, LogOut, ChevronRight, Check, Building2, Phone, Mail, MapPin, Calendar } from 'lucide-react';

const PROFILE = {
  name: 'Андрій Мельник',
  email: 'a.melnyk@autoparts.ua',
  phone: '+38 050 123 45 67',
  position: 'Менеджер з продажів',
  department: 'Відділ B2B продажів',
  location: 'Київ, Україна',
  joined: '2022-03-15',
  lastLogin: '2024-05-28 15:44',
  avatar: null as null | string,
  role: 'Менеджер',
  ordersTotal: 142,
  revenue: '₴ 823 400',
  clients: 28,
};

const ORGANIZATIONS = [
  { id: 'O1', name: 'ТОВ «АвтоДілер»',          type: 'Дилер',       orders: 42, active: true  },
  { id: 'O2', name: 'Автосервіс «Мотор»',         type: 'СТО',         orders: 38, active: true  },
  { id: 'O3', name: 'СТО «Фенікс»',              type: 'СТО',         orders: 31, active: false },
  { id: 'O4', name: 'Автосервіс «Гараж Плюс»',   type: 'СТО',         orders: 27, active: true  },
];

const NOTIFICATIONS = [
  { id: 'N1', title: 'Нове замовлення',       desc: 'ТОВ «АвтоДілер» оформив замовлення ORD-2024-2889', time: '14:32', read: false, type: 'order'    },
  { id: 'N2', title: 'Оплата підтверджена',   desc: 'Отримано оплату по ORD-2024-2887 на суму ₴ 23 400', time: '12:18', read: false, type: 'payment'  },
  { id: 'N3', title: 'Документ підписано',    desc: 'Договір з СТО «Фенікс» підписано електронним підписом',time: '10:05', read: true,  type: 'doc'      },
  { id: 'N4', title: 'Нагадування ТО',        desc: 'Ford Transit AA3456GG потребує планового ТО',        time: 'Вчора', read: true,  type: 'reminder' },
];

const TABS = ['Профіль', 'Організації', 'Сповіщення', 'Безпека'];
const NTYPE_COLORS: Record<string, string> = { order: '#3b82f6', payment: '#16a34a', doc: '#0891b2', reminder: '#d97706' };

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const [twoFA, setTwoFA] = useState(false);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  const unread = notifs.filter(n => !n.read).length;

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <User style={{ color: '#f59e0b', width: 22, height: 22 }} />
        <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Мій профіль</h1>
      </div>

      {/* Profile Hero */}
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)', padding: '2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: '3px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 700, color: 'white' }}>
            АМ
          </div>
          <button style={{ position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: '50%', background: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}>
            <Camera style={{ width: 13, height: 13, color: '#374151' }} />
          </button>
        </div>
        <div style={{ color: 'white' }}>
          <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{PROFILE.name}</p>
          <p style={{ margin: '4px 0 0', opacity: 0.8 }}>{PROFILE.position} · {PROFILE.department}</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>📍 {PROFILE.location}</span>
            <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>📅 З {PROFILE.joined}</span>
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[{ label: 'Замовлень', value: PROFILE.ordersTotal }, { label: 'Виручка', value: PROFILE.revenue }, { label: 'Клієнтів', value: PROFILE.clients }].map(s => (
            <div key={s.label} style={{ textAlign: 'center', color: 'white' }}>
              <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>{s.value}</p>
              <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.7 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', padding: '0 1.5rem' }}>
        {TABS.map((tab, i) => (
          <button key={tab} onClick={() => setActiveTab(i)} style={{ padding: '0.875rem 1.25rem', border: 'none', borderBottom: activeTab === i ? '2px solid #f59e0b' : '2px solid transparent', background: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: activeTab === i ? 700 : 400, color: activeTab === i ? '#f59e0b' : '#64748b', position: 'relative' }}>
            {tab}
            {tab === 'Сповіщення' && unread > 0 && (
              <span style={{ position: 'absolute', top: 8, right: 6, width: 16, height: 16, background: '#ef4444', color: 'white', borderRadius: '50%', fontSize: '0.65rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{unread}</span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: '1.5rem' }}>

        {/* ПРОФІЛЬ */}
        {activeTab === 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
            <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>Особисті дані</h2>
                <button onClick={() => setEditMode(!editMode)} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', border: '1px solid #e2e8f0', borderRadius: 8, background: editMode ? '#f59e0b' : 'white', color: editMode ? 'white' : '#374151', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                  <Edit style={{ width: 13, height: 13 }} /> {editMode ? 'Зберегти' : 'Редагувати'}
                </button>
              </div>
              {[
                { icon: User,      label: "Повне ім'я", value: PROFILE.name },
                { icon: Mail,      label: 'Email',       value: PROFILE.email },
                { icon: Phone,     label: 'Телефон',     value: PROFILE.phone },
                { icon: Building2, label: 'Відділ',      value: PROFILE.department },
                { icon: MapPin,    label: 'Місто',       value: PROFILE.location },
                { icon: Calendar,  label: 'Дата реєстрації', value: PROFILE.joined },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1rem' }}>
                  <div style={{ width: 36, height: 36, background: '#fef3c7', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <f.icon style={{ width: 16, height: 16, color: '#f59e0b' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '0.72rem', color: '#94a3b8' }}>{f.label}</p>
                    {editMode ? (
                      <input defaultValue={f.value} style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: '0.875rem', outline: 'none', marginTop: 2, boxSizing: 'border-box' }} />
                    ) : (
                      <p style={{ margin: '2px 0 0', fontWeight: 600, fontSize: '0.875rem' }}>{f.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
              <h2 style={{ margin: '0 0 1.25rem', fontWeight: 700, fontSize: '1rem' }}>Роль та доступ</h2>
              <div style={{ padding: '1rem', background: '#f5f3ff', borderRadius: 10, marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Shield style={{ width: 20, height: 20, color: '#7c3aed' }} />
                  <div>
                    <p style={{ margin: 0, fontWeight: 700 }}>{PROFILE.role}</p>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: '#7c3aed' }}>Поточна роль</p>
                  </div>
                </div>
              </div>
              {['Управління замовленнями', 'Перегляд каталогу', 'Документи клієнтів', 'Звіт по своїх клієнтах'].map(p => (
                <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Check style={{ width: 14, height: 14, color: '#16a34a' }} />
                  <span style={{ fontSize: '0.875rem' }}>{p}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ОРГАНІЗАЦІЇ */}
        {activeTab === 1 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {ORGANIZATIONS.map(org => (
              <div key={org.id} style={{ background: 'white', borderRadius: 12, border: `1px solid ${org.active ? '#e2e8f0' : '#fca5a5'}`, padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ width: 40, height: 40, background: '#eff6ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 style={{ width: 20, height: 20, color: '#2563eb' }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: org.active ? '#f0fdf4' : '#fef2f2', color: org.active ? '#16a34a' : '#dc2626' }}>
                    {org.active ? 'Активний' : 'Неактивний'}
                  </span>
                </div>
                <p style={{ margin: '0 0 4px', fontWeight: 700 }}>{org.name}</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>{org.type} · {org.orders} замовлень</p>
                <button style={{ marginTop: '1rem', width: '100%', padding: '7px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                  Відкрити профіль <ChevronRight style={{ width: 14, height: 14 }} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* СПОВІЩЕННЯ */}
        {activeTab === 2 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>{unread} непрочитаних</p>
              <button onClick={markAllRead} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.8rem', color: '#f59e0b', fontWeight: 600 }}>Позначити всі прочитаними</button>
            </div>
            <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              {notifs.map((n, i) => (
                <div key={n.id} onClick={() => setNotifs(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))} style={{ padding: '1rem 1.25rem', borderBottom: i < notifs.length - 1 ? '1px solid #f1f5f9' : 'none', display: 'flex', gap: 12, cursor: 'pointer', background: n.read ? 'white' : '#fefce8', transition: 'background 0.15s' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: n.read ? 'transparent' : NTYPE_COLORS[n.type], marginTop: 5, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <p style={{ margin: 0, fontWeight: n.read ? 500 : 700, fontSize: '0.875rem' }}>{n.title}</p>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8', flexShrink: 0 }}>{n.time}</span>
                    </div>
                    <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: '#64748b' }}>{n.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* БЕЗПЕКА */}
        {activeTab === 3 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
            <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
              <h2 style={{ margin: '0 0 1.25rem', fontWeight: 700, fontSize: '1rem' }}>Безпека акаунту</h2>
              {[
                { label: '2-факторна аутентифікація', desc: 'Додатковий захист при вході', checked: twoFA, onChange: setTwoFA },
                { label: 'Email-сповіщення', desc: 'Отримувати сповіщення на email', checked: emailNotifs, onChange: setEmailNotifs },
                { label: 'SMS-сповіщення', desc: 'Отримувати сповіщення через SMS', checked: smsNotifs, onChange: setSmsNotifs },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem' }}>{s.label}</p>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>{s.desc}</p>
                  </div>
                  <div
                    onClick={() => s.onChange(!s.checked)}
                    style={{ width: 44, height: 24, borderRadius: 12, background: s.checked ? '#f59e0b' : '#e2e8f0', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}
                  >
                    <div style={{ position: 'absolute', top: 3, left: s.checked ? 22 : 2, width: 18, height: 18, borderRadius: '50%', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'left 0.2s' }} />
                  </div>
                </div>
              ))}
              <button style={{ marginTop: '1.25rem', width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' }}>
                Змінити пароль
              </button>
            </div>

            <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
              <h2 style={{ margin: '0 0 1.25rem', fontWeight: 700, fontSize: '1rem' }}>Активні сесії</h2>
              {[
                { device: 'Chrome / macOS', ip: '178.94.xx.xx', location: 'Київ', time: 'Зараз', current: true },
                { device: 'Safari / iPhone', ip: '178.94.xx.xx', location: 'Київ', time: '2 год тому', current: false },
              ].map((session, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 0', borderBottom: i === 0 ? '1px solid #f1f5f9' : 'none' }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem' }}>{session.device}</p>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>{session.ip} · {session.location} · {session.time}</p>
                  </div>
                  {session.current ? (
                    <span style={{ fontSize: '0.72rem', background: '#f0fdf4', color: '#16a34a', padding: '3px 10px', borderRadius: 999, fontWeight: 600 }}>Поточна</span>
                  ) : (
                    <button style={{ fontSize: '0.75rem', color: '#dc2626', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}>Завершити</button>
                  )}
                </div>
              ))}
              <button style={{ marginTop: '1.25rem', width: '100%', padding: '10px', border: '1px solid #fca5a5', borderRadius: 8, background: '#fef2f2', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <LogOut style={{ width: 15, height: 15 }} /> Вийти з усіх пристроїв
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
