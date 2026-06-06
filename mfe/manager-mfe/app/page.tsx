'use client';

import React, { useState } from 'react';
import { Users, Plus, Search, Shield, Building2, Mail, Phone, CheckCircle2, Clock, AlertCircle, Settings, Edit, Trash2 } from 'lucide-react';

const ROLES = ['Адміністратор', 'Менеджер', 'Аналітик', 'Оператор', 'Лише перегляд'];
const DEPARTMENTS = ['Всі', 'Продажі', 'Логістика', 'Фінанси', 'ІТ', 'Управління'];

const USERS = [
  { id: 'U001', name: 'Іваненко Олексій',  email: 'o.ivanenko@autoparts.ua',  phone: '+38 050 111 2233', role: 'Менеджер',       dept: 'Продажі',    status: 'active',   lastSeen: '2024-05-28 14:32', orders: 142, revenue: 823400 },
  { id: 'U002', name: 'Петренко Вікторія', email: 'v.petrenko@autoparts.ua',  phone: '+38 067 222 3344', role: 'Менеджер',       dept: 'Продажі',    status: 'active',   lastSeen: '2024-05-28 12:18', orders: 118, revenue: 647200 },
  { id: 'U003', name: 'Сидоренко Михайло', email: 'm.sydorenko@autoparts.ua', phone: '+38 093 333 4455', role: 'Аналітик',       dept: 'Фінанси',    status: 'active',   lastSeen: '2024-05-27 17:05', orders: 0,   revenue: 0      },
  { id: 'U004', name: 'Коваленко Андрій',  email: 'a.kovalenko@autoparts.ua', phone: '+38 098 444 5566', role: 'Адміністратор',  dept: 'ІТ',         status: 'active',   lastSeen: '2024-05-28 15:44', orders: 0,   revenue: 0      },
  { id: 'U005', name: 'Бондаренко Олена',  email: 'o.bondarenko@autoparts.ua',phone: '+38 063 555 6677', role: 'Оператор',       dept: 'Логістика',  status: 'inactive', lastSeen: '2024-05-10 09:22', orders: 67,  revenue: 312500 },
  { id: 'U006', name: 'Лисенко Дмитро',   email: 'd.lysenko@autoparts.ua',   phone: '+38 050 666 7788', role: 'Менеджер',       dept: 'Продажі',    status: 'active',   lastSeen: '2024-05-28 11:55', orders: 94,  revenue: 521300 },
  { id: 'U007', name: 'Марченко Тетяна',  email: 't.marchenko@autoparts.ua', phone: '+38 067 777 8899', role: 'Лише перегляд',  dept: 'Управління', status: 'active',   lastSeen: '2024-05-26 16:40', orders: 0,   revenue: 0      },
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  'Адміністратор': ['Керування користувачами', 'Всі звіти', 'Налаштування системи', 'Управління ролями', 'Перегляд всіх даних'],
  'Менеджер':      ['Управління замовленнями', 'Перегляд каталогу', 'Документи клієнтів', 'Звіт по своїх клієнтах'],
  'Аналітик':      ['Всі звіти', 'Перегляд всіх даних', 'Експорт даних'],
  'Оператор':      ['Управління замовленнями', 'Перегляд каталогу', 'Документи'],
  'Лише перегляд': ['Перегляд замовлень', 'Перегляд каталогу'],
};

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; icon: React.ComponentType<{ style?: React.CSSProperties }> }> = {
  active:   { label: 'Активний',    color: '#16a34a', bg: '#f0fdf4', icon: CheckCircle2 },
  inactive: { label: 'Не активний', color: '#6b7280', bg: '#f9fafb', icon: Clock        },
  blocked:  { label: 'Заблокований',color: '#dc2626', bg: '#fef2f2', icon: AlertCircle  },
};

export default function ManagerPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('Всі');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [activeTab, setActiveTab] = useState<'users'|'roles'>('users');

  const filtered = USERS.filter(u => {
    const matchSearch = [u.name, u.email, u.role, u.dept].some(f => f.toLowerCase().includes(search.toLowerCase()));
    const matchDept   = deptFilter === 'Всі' || u.dept === deptFilter;
    return matchSearch && matchDept;
  });

  const user = USERS.find(u => u.id === selectedUser);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Users style={{ color: '#7c3aed', width: 22, height: 22 }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Управління командою</h1>
        </div>
        <button
          onClick={() => setShowAddUser(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', border: 'none', borderRadius: 8, background: '#7c3aed', color: 'white', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}
        >
          <Plus style={{ width: 16, height: 16 }} /> Додати користувача
        </button>
      </div>

      {/* Stats */}
      <div style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Всього', value: USERS.length, color: '#374151' },
          { label: 'Активних', value: USERS.filter(u => u.status === 'active').length, color: '#16a34a' },
          { label: 'Неактивних', value: USERS.filter(u => u.status === 'inactive').length, color: '#6b7280' },
          { label: 'Менеджерів', value: USERS.filter(u => u.role === 'Менеджер').length, color: '#7c3aed' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 10, padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', padding: '0 1.5rem' }}>
        {([['users', 'Користувачі'], ['roles', 'Ролі та права']] as const).map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={{ padding: '0.75rem 1.25rem', border: 'none', borderBottom: activeTab === key ? '2px solid #7c3aed' : '2px solid transparent', background: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: activeTab === key ? 700 : 400, color: activeTab === key ? '#7c3aed' : '#64748b' }}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'users' ? (
        <div style={{ padding: '1rem 1.5rem' }}>
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 360 }}>
              <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#94a3b8' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Пошук за ім'ям або email…" style={{ width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            {DEPARTMENTS.map(d => (
              <button key={d} onClick={() => setDeptFilter(d)} style={{ padding: '7px 12px', border: '1px solid', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: deptFilter === d ? 600 : 400, borderColor: deptFilter === d ? '#7c3aed' : '#e2e8f0', background: deptFilter === d ? '#f5f3ff' : 'white', color: deptFilter === d ? '#7c3aed' : '#64748b' }}>{d}</button>
            ))}
          </div>

          {/* Users Table */}
          <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: '1rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Користувач', 'Відділ', 'Роль', 'Замовлень', 'Виручка', 'Остання активність', 'Статус', ''].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => {
                  const s = STATUS_CFG[u.status];
                  const StatusIcon = s.icon;
                  return (
                    <tr key={u.id} onClick={() => setSelectedUser(u.id === selectedUser ? null : u.id)} style={{ borderTop: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.1s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'white')}
                    >
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', fontWeight: 700, fontSize: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <div>
                            <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem' }}>{u.name}</p>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem' }}>{u.dept}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{ background: '#f1f5f9', color: '#374151', padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 500 }}>{u.role}</span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: u.orders > 0 ? 600 : 400, color: u.orders > 0 ? '#374151' : '#94a3b8' }}>{u.orders || '—'}</td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: u.revenue > 0 ? 700 : 400, color: u.revenue > 0 ? '#374151' : '#94a3b8' }}>{u.revenue > 0 ? `₴ ${u.revenue.toLocaleString()}` : '—'}</td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: '#64748b' }}>{u.lastSeen}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, background: s.bg, color: s.color, fontSize: '0.72rem', fontWeight: 600 }}>
                          <StatusIcon style={{ width: 11, height: 11 }} />
                          {s.label}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button style={{ padding: '5px 8px', border: '1px solid #e2e8f0', borderRadius: 6, background: 'white', cursor: 'pointer' }} onClick={e => e.stopPropagation()}>
                            <Edit style={{ width: 13, height: 13, color: '#64748b' }} />
                          </button>
                          <button style={{ padding: '5px 8px', border: '1px solid #fee2e2', borderRadius: 6, background: 'white', cursor: 'pointer' }} onClick={e => e.stopPropagation()}>
                            <Trash2 style={{ width: 13, height: 13, color: '#dc2626' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* User Detail */}
          {user && (
            <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontWeight: 700 }}>{user.name}</h2>
                <button onClick={() => setSelectedUser(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.25rem', color: '#94a3b8' }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {[['Email', user.email], ['Телефон', user.phone], ['Роль', user.role], ['Відділ', user.dept], ['Замовлень', String(user.orders)], ['Виручка', user.revenue > 0 ? `₴ ${user.revenue.toLocaleString()}` : '—']].map(([l, v]) => (
                  <div key={l}>
                    <p style={{ margin: 0, fontSize: '0.72rem', color: '#94a3b8' }}>{l}</p>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, fontSize: '0.875rem' }}>{v}</p>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <p style={{ margin: '0 0 8px', fontSize: '0.8rem', fontWeight: 600, color: '#374151' }}>Права доступу:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(ROLE_PERMISSIONS[user.role] || []).map(p => (
                    <span key={p} style={{ background: '#f5f3ff', color: '#7c3aed', padding: '4px 12px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 500 }}>{p}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ padding: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {Object.entries(ROLE_PERMISSIONS).map(([role, perms]) => {
              const usersWithRole = USERS.filter(u => u.role === role).length;
              return (
                <div key={role} style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>{role}</p>
                      <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>{usersWithRole} користувачів</p>
                    </div>
                    <div style={{ width: 36, height: 36, background: '#f5f3ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Shield style={{ width: 18, height: 18, color: '#7c3aed' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {perms.map(p => (
                      <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 style={{ width: 13, height: 13, color: '#16a34a', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.8rem', color: '#374151' }}>{p}</span>
                      </div>
                    ))}
                  </div>
                  <button style={{ marginTop: '1rem', width: '100%', padding: '7px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                    <Settings style={{ width: 13, height: 13 }} /> Редагувати права
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontWeight: 700 }}>Новий користувач</h2>
              <button onClick={() => setShowAddUser(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.5rem', color: '#94a3b8' }}>×</button>
            </div>
            {[
              { label: "Повне ім'я", placeholder: 'Прізвище Ім\'я По-батькові' },
              { label: 'Email', placeholder: 'email@autoparts.ua' },
              { label: 'Телефон', placeholder: '+38 0XX XXX XXXX' },
            ].map(f => (
              <div key={f.label} style={{ marginBottom: '0.875rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>{f.label}</label>
                <input placeholder={f.placeholder} style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}
            {[{ label: 'Роль', opts: ROLES }, { label: 'Відділ', opts: DEPARTMENTS.filter(d => d !== 'Всі') }].map(f => (
              <div key={f.label} style={{ marginBottom: '0.875rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>{f.label}</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none' }}>
                  {f.opts.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button onClick={() => setShowAddUser(false)} style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontWeight: 600 }}>Скасувати</button>
              <button onClick={() => setShowAddUser(false)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 8, background: '#7c3aed', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Запросити</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
