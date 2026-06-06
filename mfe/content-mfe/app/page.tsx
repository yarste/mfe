'use client';

import React, { useState } from 'react';
import { Newspaper, Plus, Search, Eye, Edit, Trash2, Image, FileText, Globe, Lock, Clock, CheckCircle2, Tag, Filter } from 'lucide-react';

const ARTICLES = [
  { id: 'ART-001', title: 'Як обрати правильне моторне мастило для вашого авто',        category: 'Поради',    status: 'published', views: 4820, date: '2024-05-20', author: 'Іваненко О.', tags: ['мастило', 'двигун', 'поради'] },
  { id: 'ART-002', title: 'Топ-5 ознак зношених гальмівних колодок',                    category: 'Безпека',   status: 'published', views: 3210, date: '2024-05-18', author: 'Петренко В.', tags: ['гальма', 'безпека', 'ТО'] },
  { id: 'ART-003', title: 'Акція травень: знижки до 30% на фільтри Mann',               category: 'Акції',     status: 'published', views: 6540, date: '2024-05-15', author: 'Маркетинг',   tags: ['акція', 'фільтри', 'mann'] },
  { id: 'ART-004', title: 'Новинки каталогу: підшипники SKF серії 2024',                category: 'Новинки',   status: 'draft',     views: 0,    date: '2024-05-28', author: 'Іваненко О.', tags: ['skf', 'підшипники', 'новинки'] },
  { id: 'ART-005', title: 'Чому оригінальні запчастини кращі за аналоги',              category: 'Поради',    status: 'review',    views: 0,    date: '2024-05-27', author: 'Сидоренко М.',tags: ['оригінал', 'якість'] },
  { id: 'ART-006', title: 'Правильна підготовка авто до зими: чек-лист на 20 пунктів', category: 'Поради',    status: 'published', views: 9180, date: '2024-05-10', author: 'Петренко В.', tags: ['зима', 'підготовка', 'чек-лист'] },
  { id: 'ART-007', title: 'Спеціальні умови для корпоративних клієнтів B2B',            category: 'Бізнес',    status: 'published', views: 1240, date: '2024-05-08', author: 'Маркетинг',   tags: ['b2b', 'знижки', 'корпоративний'] },
  { id: 'ART-008', title: 'Відгук клієнта: 5 000 км на маслі Mobil 5W-30',             category: 'Відгуки',   status: 'archived',  views: 2150, date: '2024-04-28', author: 'Редактор',    tags: ['відгук', 'mobil'] },
];

const CATEGORIES = ['Всі', 'Поради', 'Безпека', 'Акції', 'Новинки', 'Бізнес', 'Відгуки'];

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; icon: React.ComponentType<{ style?: React.CSSProperties }> }> = {
  published: { label: 'Опубліковано', color: '#16a34a', bg: '#f0fdf4', icon: Globe        },
  draft:     { label: 'Чернетка',     color: '#6b7280', bg: '#f9fafb', icon: FileText     },
  review:    { label: 'На перевірці', color: '#d97706', bg: '#fffbeb', icon: Clock        },
  archived:  { label: 'В архіві',     color: '#94a3b8', bg: '#f1f5f9', icon: Lock         },
};

const STATS = [
  { label: 'Всього статей',   value: ARTICLES.length, color: '#374151' },
  { label: 'Опублікованих',   value: ARTICLES.filter(a => a.status === 'published').length, color: '#16a34a' },
  { label: 'Чернеток',        value: ARTICLES.filter(a => a.status === 'draft').length,     color: '#6b7280' },
  { label: 'Загальних переглядів', value: ARTICLES.reduce((sum, a) => sum + a.views, 0).toLocaleString(), color: '#7c3aed' },
];

export default function ContentPage() {
  const [search, setSearch]     = useState('');
  const [catFilter, setCatFilter] = useState('Всі');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreate, setShowCreate]  = useState(false);

  const filtered = ARTICLES.filter(a => {
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) || a.tags.some(t => t.includes(search.toLowerCase()));
    const matchCat    = catFilter === 'Всі' || a.category === catFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Newspaper style={{ color: '#ec4899', width: 22, height: 22 }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Контент-менеджмент</h1>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', border: 'none', borderRadius: 8, background: '#ec4899', color: 'white', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}
        >
          <Plus style={{ width: 16, height: 16 }} /> Нова стаття
        </button>
      </div>

      {/* Stats */}
      <div style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {STATS.map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 10, padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ padding: '0 1.5rem 0.875rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 380 }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#94a3b8' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Пошук статей, тегів…" style={{ width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCatFilter(c)} style={{ padding: '6px 12px', border: '1px solid', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: catFilter === c ? 600 : 400, borderColor: catFilter === c ? '#ec4899' : '#e2e8f0', background: catFilter === c ? '#fdf2f8' : 'white', color: catFilter === c ? '#ec4899' : '#64748b' }}>{c}</button>
          ))}
        </div>
        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: '7px 28px 7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.8rem', background: 'white', cursor: 'pointer', appearance: 'none', color: '#64748b' }}>
            <option value="all">Всі статуси</option>
            <option value="published">Опубліковано</option>
            <option value="draft">Чернетки</option>
            <option value="review">На перевірці</option>
            <option value="archived">Архів</option>
          </select>
          <Filter style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 13, height: 13, color: '#94a3b8', pointerEvents: 'none' }} />
        </div>
      </div>

      {/* Articles List */}
      <div style={{ margin: '0 1.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {filtered.map(article => {
          const s = STATUS_CFG[article.status];
          const StatusIcon = s.icon;
          return (
            <div key={article.id} style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              {/* Thumbnail */}
              <div style={{ width: 80, height: 60, background: `hsl(${article.title.length * 7 % 360}, 60%, 92%)`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Image style={{ width: 24, height: 24, opacity: 0.4, color: `hsl(${article.title.length * 7 % 360}, 60%, 40%)` }} />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.4 }}>{article.title}</p>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, background: s.bg, color: s.color, fontSize: '0.72rem', fontWeight: 600, flexShrink: 0 }}>
                    <StatusIcon style={{ width: 11, height: 11 }} />
                    {s.label}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.75rem', background: '#fdf2f8', color: '#ec4899', padding: '2px 10px', borderRadius: 999, fontWeight: 600 }}>{article.category}</span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>✍️ {article.author}</span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>📅 {article.date}</span>
                  {article.views > 0 && <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>👁️ {article.views.toLocaleString()} переглядів</span>}
                </div>
                <div style={{ display: 'flex', gap: 5, marginTop: 8, flexWrap: 'wrap' }}>
                  {article.tags.map(tag => (
                    <span key={tag} style={{ fontSize: '0.7rem', background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: 999 }}>#{tag}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button style={{ padding: '6px 10px', border: '1px solid #e2e8f0', borderRadius: 7, background: 'white', cursor: 'pointer' }}>
                  <Eye style={{ width: 14, height: 14, color: '#64748b' }} />
                </button>
                <button style={{ padding: '6px 10px', border: '1px solid #e2e8f0', borderRadius: 7, background: 'white', cursor: 'pointer' }}>
                  <Edit style={{ width: 14, height: 14, color: '#64748b' }} />
                </button>
                <button style={{ padding: '6px 10px', border: '1px solid #fee2e2', borderRadius: 7, background: 'white', cursor: 'pointer' }}>
                  <Trash2 style={{ width: 14, height: 14, color: '#dc2626' }} />
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
            <Newspaper style={{ width: 40, height: 40, margin: '0 auto 0.75rem', opacity: 0.3 }} />
            <p style={{ fontWeight: 600 }}>Статей не знайдено</p>
          </div>
        )}
      </div>

      {/* Create Article Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 560 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontWeight: 700 }}>Нова стаття</h2>
              <button onClick={() => setShowCreate(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.5rem', color: '#94a3b8' }}>×</button>
            </div>
            <div style={{ marginBottom: '0.875rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374141', marginBottom: 4 }}>Заголовок статті *</label>
              <input placeholder="Введіть привабливий заголовок…" style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.875rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374141', marginBottom: 4 }}>Категорія</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none' }}>
                  {CATEGORIES.filter(c => c !== 'Всі').map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374141', marginBottom: 4 }}>Статус</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none' }}>
                  <option>Чернетка</option>
                  <option>На перевірці</option>
                  <option>Опубліковано</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: '0.875rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374141', marginBottom: 4 }}>Короткий опис</label>
              <textarea placeholder="Короткий вступ до статті (160 символів)…" rows={3} style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }} />
            </div>
            <div style={{ marginBottom: '0.875rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374141', marginBottom: 4 }}>Теги (через кому)</label>
              <input placeholder="мастило, двигун, поради…" style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button onClick={() => setShowCreate(false)} style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontWeight: 600 }}>Скасувати</button>
              <button onClick={() => setShowCreate(false)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 8, background: '#6b7280', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Зберегти чернетку</button>
              <button onClick={() => setShowCreate(false)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 8, background: '#ec4899', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Опублікувати</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
