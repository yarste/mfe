'use client';

import React, { useState } from 'react';
import { FileText, Download, Eye, Search, Filter, Plus, Upload, File, FileSpreadsheet, FileImage, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

const DOCUMENTS = [
  { id: 'DOC-001', name: 'Рахунок-фактура ORD-2024-2891',  type: 'invoice',    client: 'Автосервіс «Мотор»',      date: '2024-05-28', size: '245 KB', status: 'signed',  format: 'pdf' },
  { id: 'DOC-002', name: 'Видаткова накладна ORD-2024-2890', type: 'waybill',  client: 'СТО «Фенікс»',           date: '2024-05-27', size: '189 KB', status: 'sent',    format: 'pdf' },
  { id: 'DOC-003', name: 'Договір постачання ТОВ АвтоДілер', type: 'contract', client: 'ТОВ «АвтоДілер»',        date: '2024-05-20', size: '1.2 MB', status: 'signed',  format: 'pdf' },
  { id: 'DOC-004', name: 'Акт звірки квітень 2024',          type: 'act',      client: 'ФОП Петренко О.М.',       date: '2024-05-15', size: '98 KB',  status: 'pending', format: 'xlsx' },
  { id: 'DOC-005', name: 'Специфікація до договору №15',     type: 'spec',     client: 'ТОВ «АвтоДілер»',        date: '2024-05-10', size: '340 KB', status: 'signed',  format: 'pdf' },
  { id: 'DOC-006', name: 'Довіреність від 15.05.2024',        type: 'proxy',    client: 'Автосервіс «Гараж Плюс»', date: '2024-05-15', size: '156 KB', status: 'expired', format: 'pdf' },
  { id: 'DOC-007', name: 'Прайс-лист травень 2024',           type: 'price',    client: 'Всі клієнти',             date: '2024-05-01', size: '2.1 MB', status: 'active',  format: 'xlsx' },
  { id: 'DOC-008', name: 'Акт виконаних робіт ORD-2024-2887', type: 'act',     client: 'Автосервіс «Гараж Плюс»', date: '2024-05-25', size: '112 KB', status: 'sent',    format: 'pdf' },
];

const TYPE_LABELS: Record<string, string> = {
  invoice: 'Рахунок',  waybill: 'Накладна',  contract: 'Договір',
  act: 'Акт',          spec: 'Специфікація', proxy: 'Довіреність', price: 'Прайс-лист',
};

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; icon: React.ComponentType<{ style?: React.CSSProperties }> }> = {
  signed:  { label: 'Підписано', color: '#16a34a', bg: '#f0fdf4', icon: CheckCircle2 },
  sent:    { label: 'Відправлено', color: '#2563eb', bg: '#eff6ff', icon: FileText },
  pending: { label: 'Очікує підпису', color: '#d97706', bg: '#fffbeb', icon: Clock },
  active:  { label: 'Актуальний', color: '#7c3aed', bg: '#f5f3ff', icon: CheckCircle2 },
  expired: { label: 'Застарів', color: '#dc2626', bg: '#fef2f2', icon: AlertCircle },
};

const FORMAT_ICON: Record<string, React.ComponentType<{ style?: React.CSSProperties }>> = {
  pdf: File,
  xlsx: FileSpreadsheet,
  img: FileImage,
};

const TYPES_FILTER = ['Всі', ...Object.keys(TYPE_LABELS)];

export default function DocumentsPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('Всі');
  const [showUpload, setShowUpload] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const filtered = DOCUMENTS.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.client.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'Всі' || d.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FileText style={{ color: '#0891b2', width: 22, height: 22 }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Документи</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setShowUpload(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: '#374151' }}
          >
            <Upload style={{ width: 14, height: 14 }} /> Завантажити
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', border: 'none', borderRadius: 8, background: '#0891b2', color: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
            <Plus style={{ width: 14, height: 14 }} /> Створити
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Всього документів', value: DOCUMENTS.length, color: '#0891b2' },
          { label: 'Підписані',         value: DOCUMENTS.filter(d => d.status === 'signed').length, color: '#16a34a' },
          { label: 'Очікують підпису',  value: DOCUMENTS.filter(d => d.status === 'pending').length, color: '#d97706' },
          { label: 'Застаріли',         value: DOCUMENTS.filter(d => d.status === 'expired').length, color: '#dc2626' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 10, padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ padding: '0 1.5rem 0.75rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 380 }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#94a3b8' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Пошук документів…"
            style={{ width: '100%', paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {TYPES_FILTER.map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              style={{ padding: '6px 12px', border: '1px solid', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: typeFilter === t ? 600 : 400,
                borderColor: typeFilter === t ? '#0891b2' : '#e2e8f0', background: typeFilter === t ? '#ecfeff' : 'white', color: typeFilter === t ? '#0891b2' : '#64748b' }}
            >
              {t === 'Всі' ? 'Всі' : TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 12px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: '0.8rem', color: '#64748b', marginLeft: 'auto' }}>
          <Download style={{ width: 14, height: 14 }} /> Експорт списку
        </button>
      </div>

      {/* Table */}
      <div style={{ margin: '0 1.5rem 1.5rem', background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Назва документа', 'Тип', 'Клієнт', 'Дата', 'Розмір', 'Статус', 'Дії'].map(h => (
                <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(doc => {
              const s = STATUS_CFG[doc.status];
              const StatusIcon = s.icon;
              const FormatIcon = FORMAT_ICON[doc.format] || File;
              return (
                <tr key={doc.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'white')}
                >
                  <td style={{ padding: '0.875rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 32, height: 32, background: doc.format === 'pdf' ? '#fee2e2' : '#dcfce7', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <FormatIcon style={{ width: 16, height: 16, color: doc.format === 'pdf' ? '#dc2626' : '#16a34a' }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem' }}>{doc.name}</p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', fontFamily: 'monospace' }}>{doc.id}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.875rem 1rem' }}>
                    <span style={{ background: '#f1f5f9', color: '#374151', padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 500 }}>{TYPE_LABELS[doc.type]}</span>
                  </td>
                  <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>{doc.client}</td>
                  <td style={{ padding: '0.875rem 1rem', fontSize: '0.82rem', color: '#64748b' }}>{doc.date}</td>
                  <td style={{ padding: '0.875rem 1rem', fontSize: '0.82rem', color: '#64748b' }}>{doc.size}</td>
                  <td style={{ padding: '0.875rem 1rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 999, background: s.bg, color: s.color, fontSize: '0.75rem', fontWeight: 600 }}>
                      <StatusIcon style={{ width: 12, height: 12 }} />
                      {s.label}
                    </span>
                  </td>
                  <td style={{ padding: '0.875rem 1rem' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button style={{ padding: '5px 10px', border: '1px solid #e2e8f0', borderRadius: 7, background: 'white', cursor: 'pointer', fontSize: '0.75rem', color: '#374151', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Eye style={{ width: 12, height: 12 }} /> Переглянути
                      </button>
                      <button style={{ padding: '5px 10px', border: '1px solid #e2e8f0', borderRadius: 7, background: 'white', cursor: 'pointer', fontSize: '0.75rem', color: '#374151', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Download style={{ width: 12, height: 12 }} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
            <FileText style={{ width: 40, height: 40, margin: '0 auto 0.75rem', opacity: 0.3 }} />
            <p style={{ fontWeight: 600 }}>Документів не знайдено</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontWeight: 700 }}>Завантажити документ</h2>
              <button onClick={() => setShowUpload(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.5rem', color: '#94a3b8', lineHeight: 1 }}>×</button>
            </div>
            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); }}
              style={{
                border: `2px dashed ${dragOver ? '#0891b2' : '#e2e8f0'}`, borderRadius: 12, padding: '2.5rem 1rem', textAlign: 'center', cursor: 'pointer',
                background: dragOver ? '#ecfeff' : '#f8fafc', transition: 'all 0.2s', marginBottom: '1rem',
              }}
            >
              <Upload style={{ width: 36, height: 36, color: '#0891b2', margin: '0 auto 0.75rem' }} />
              <p style={{ margin: 0, fontWeight: 600, color: '#374151' }}>Перетягніть файли або натисніть для вибору</p>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>PDF, DOCX, XLSX — до 50 МБ</p>
            </div>
            <div style={{ marginBottom: '0.875rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>Тип документа</label>
              <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none' }}>
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '0.875rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>Клієнт</label>
              <input placeholder="Прив'язати до клієнта…" style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button onClick={() => setShowUpload(false)} style={{ flex: 1, padding: '10px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontWeight: 600 }}>Скасувати</button>
              <button onClick={() => setShowUpload(false)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 8, background: '#0891b2', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Завантажити</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
