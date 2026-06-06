'use client';

import React, { useState } from 'react';
import { Search, SlidersHorizontal, ShoppingCart, Star, ChevronDown, LayoutGrid, List, Tag, Package } from 'lucide-react';

const CATEGORIES = ['Всі', 'Двигун', 'Гальма', 'Підвіска', 'Електрика', 'Фільтри', 'Трансмісія', 'Кузов'];
const BRANDS_F   = ['Всі бренди', 'Bosch', 'Mann', 'NGK', 'Brembo', 'Mobil', 'Febi', 'LuK', 'SKF', 'Gates'];

const PRODUCTS = [
  { id: 1,  name: 'Моторна олива Mobil 5W-30 Synt S 4L', sku: 'OIL-5W30-4L',  cat: 'Двигун',    brand: 'Mobil',  price: 580,  oldPrice: 720,  stock: 85,  rating: 4.8, reviews: 342, compatible: ['BMW 3', 'Audi A4', 'VW Golf'] },
  { id: 2,  name: 'Гальмівні диски Brembo Disco 09.A664.11', sku: 'BRK-DSC-001', cat: 'Гальма',  brand: 'Brembo', price: 1840, oldPrice: null,  stock: 12,  rating: 4.9, reviews: 128, compatible: ['BMW 5', 'BMW 7'] },
  { id: 3,  name: 'Повітряний фільтр Mann C 28 050',     sku: 'FLT-AIR-002',  cat: 'Фільтри',   brand: 'Mann',   price: 245,  oldPrice: 310,  stock: 130, rating: 4.6, reviews: 89,  compatible: ['VW Golf', 'Skoda Octavia'] },
  { id: 4,  name: 'Свічки запалювання NGK Iridium (к-т 4)', sku: 'SPK-SET-004', cat: 'Двигун',  brand: 'NGK',    price: 960,  oldPrice: null,  stock: 67,  rating: 4.7, reviews: 215, compatible: ['Toyota Camry', 'Honda Accord'] },
  { id: 5,  name: 'Ремінь ГРМ Gates PowerGrip',         sku: 'TIM-BLT-001',  cat: 'Двигун',    brand: 'Gates',  price: 680,  oldPrice: 820,  stock: 44,  rating: 4.7, reviews: 156, compatible: ['Renault Logan', 'Dacia Duster'] },
  { id: 6,  name: 'Масляний фільтр Bosch F026407006',    sku: 'FLT-OIL-003',  cat: 'Фільтри',   brand: 'Bosch',  price: 185,  oldPrice: 230,  stock: 200, rating: 4.5, reviews: 67,  compatible: ['BMW 1', 'BMW 3'] },
  { id: 7,  name: 'Амортизатор передній Bilstein B4',    sku: 'SUS-SHK-001',  cat: 'Підвіска',  brand: 'Febi',   price: 2100, oldPrice: null,  stock: 8,   rating: 4.9, reviews: 44,  compatible: ['Audi A6', 'VW Passat'] },
  { id: 8,  name: 'Підшипник маточини передній SKF',     sku: 'SUS-BRG-002',  cat: 'Підвіска',  brand: 'SKF',    price: 540,  oldPrice: 650,  stock: 56,  rating: 4.6, reviews: 93,  compatible: ['Opel Astra', 'Chevrolet Cruze'] },
  { id: 9,  name: 'Гальмівні колодки передні Brembo',    sku: 'BRK-PAD-002',  cat: 'Гальма',    brand: 'Brembo', price: 720,  oldPrice: null,  stock: 34,  rating: 4.8, reviews: 187, compatible: ['Honda CR-V', 'Mazda CX-5'] },
  { id: 10, name: 'Генератор Bosch 0 986 049 130',       sku: 'ELC-ALT-001',  cat: 'Електрика', brand: 'Bosch',  price: 3450, oldPrice: 3900, stock: 5,   rating: 4.7, reviews: 29,  compatible: ['Renault Megane', 'Nissan Qashqai'] },
  { id: 11, name: 'Антифриз Febi G12+ (5L)',              sku: 'CLT-G12-5L',   cat: 'Двигун',    brand: 'Febi',   price: 340,  oldPrice: null,  stock: 200, rating: 4.8, reviews: 193, compatible: ['Universal'] },
  { id: 12, name: 'Стартер Bosch 0 001 108 405',          sku: 'ELC-STR-001',  cat: 'Електрика', brand: 'Bosch',  price: 2890, oldPrice: 3200, stock: 3,   rating: 4.6, reviews: 21,  compatible: ['Ford Focus', 'Ford Fiesta'] },
];

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-0.5 rounded-full">Немає</span>;
  if (stock < 10) return <span className="text-xs text-orange-600 font-medium bg-orange-50 px-2 py-0.5 rounded-full">Мало ({stock})</span>;
  return <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">В наявності</span>;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(s => (
        <Star key={s} className={`w-3 h-3 ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`} />
      ))}
    </div>
  );
}

export default function CatalogPage() {
  const [search, setSearch]     = useState('');
  const [category, setCategory] = useState('Всі');
  const [brand, setBrand]       = useState('Всі бренди');
  const [viewMode, setViewMode] = useState<'grid'|'list'>('grid');
  const [cart, setCart]         = useState<number[]>([]);
  const [sort, setSort]         = useState('popular');

  const filtered = PRODUCTS.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchCat    = category === 'Всі' || p.cat === category;
    const matchBrand  = brand === 'Всі бренди' || p.brand === brand;
    return matchSearch && matchCat && matchBrand;
  }).sort((a, b) => {
    if (sort === 'price-asc')  return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    if (sort === 'rating')     return b.rating - a.rating;
    return b.reviews - a.reviews; // popular
  });

  const addToCart = (id: number) => setCart(c => c.includes(id) ? c : [...c, id]);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Package style={{ color: '#3b82f6', width: 22, height: 22 }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Каталог товарів</h1>
          <span style={{ marginLeft: 'auto', background: '#eff6ff', color: '#3b82f6', padding: '0.25rem 0.75rem', borderRadius: 999, fontSize: '0.8rem', fontWeight: 600 }}>
            <ShoppingCart style={{ width: 14, height: 14, display: 'inline', marginRight: 4 }} />
            {cart.length} у кошику
          </span>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0.75rem 1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 200 }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#94a3b8' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Пошук за назвою або артикулом…"
            style={{ width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
          />
        </div>

        {/* Category filter */}
        <div style={{ position: 'relative' }}>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            style={{ appearance: 'none', padding: '8px 32px 8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', background: 'white', cursor: 'pointer' }}
          >
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <ChevronDown style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#94a3b8', pointerEvents: 'none' }} />
        </div>

        {/* Brand filter */}
        <div style={{ position: 'relative' }}>
          <select
            value={brand}
            onChange={e => setBrand(e.target.value)}
            style={{ appearance: 'none', padding: '8px 32px 8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', background: 'white', cursor: 'pointer' }}
          >
            {BRANDS_F.map(b => <option key={b}>{b}</option>)}
          </select>
          <ChevronDown style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#94a3b8', pointerEvents: 'none' }} />
        </div>

        {/* Sort */}
        <div style={{ position: 'relative' }}>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            style={{ appearance: 'none', padding: '8px 32px 8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', background: 'white', cursor: 'pointer' }}
          >
            <option value="popular">Популярні</option>
            <option value="rating">Рейтинг</option>
            <option value="price-asc">Ціна ↑</option>
            <option value="price-desc">Ціна ↓</option>
          </select>
          <ChevronDown style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#94a3b8', pointerEvents: 'none' }} />
        </div>

        {/* View mode */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => setViewMode('grid')} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid', borderColor: viewMode === 'grid' ? '#3b82f6' : '#e2e8f0', background: viewMode === 'grid' ? '#eff6ff' : 'white', cursor: 'pointer' }}>
            <LayoutGrid style={{ width: 16, height: 16, color: viewMode === 'grid' ? '#3b82f6' : '#64748b' }} />
          </button>
          <button onClick={() => setViewMode('list')} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid', borderColor: viewMode === 'list' ? '#3b82f6' : '#e2e8f0', background: viewMode === 'list' ? '#eff6ff' : 'white', cursor: 'pointer' }}>
            <List style={{ width: 16, height: 16, color: viewMode === 'list' ? '#3b82f6' : '#64748b' }} />
          </button>
        </div>

        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#64748b' }}>{filtered.length} товарів</span>
      </div>

      {/* Products */}
      <div style={{ padding: '1.5rem' }}>
        {viewMode === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
            {filtered.map(p => {
              const inCart = cart.includes(p.id);
              const disc = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
              return (
                <div key={p.id} style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column', transition: 'box-shadow 0.2s' }}>
                  {/* Image */}
                  <div style={{ background: '#f1f5f9', height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    <Package style={{ width: 48, height: 48, color: '#cbd5e1' }} />
                    {p.oldPrice && (
                      <span style={{ position: 'absolute', top: 8, left: 8, background: '#ef4444', color: 'white', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>-{disc}%</span>
                    )}
                  </div>
                  <div style={{ padding: '0.875rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8', fontFamily: 'monospace' }}>{p.sku}</p>
                    <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 }}>{p.name}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <StarRating rating={p.rating} />
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>({p.reviews})</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      <span style={{ fontSize: '0.7rem', background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: 999 }}>{p.brand}</span>
                      <span style={{ fontSize: '0.7rem', background: '#eff6ff', color: '#3b82f6', padding: '2px 8px', borderRadius: 999 }}>{p.cat}</span>
                    </div>
                    <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                        <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>₴ {p.price.toLocaleString()}</span>
                        {p.oldPrice && <span style={{ fontSize: '0.8rem', color: '#94a3b8', textDecoration: 'line-through' }}>₴ {p.oldPrice.toLocaleString()}</span>}
                      </div>
                      <StockBadge stock={p.stock} />
                      <button
                        onClick={() => addToCart(p.id)}
                        style={{
                          marginTop: '0.625rem', width: '100%', padding: '0.5rem', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, transition: 'all 0.15s',
                          background: inCart ? '#f0fdf4' : '#3b82f6', color: inCart ? '#16a34a' : 'white',
                        }}
                      >
                        {inCart ? '✓ Додано' : '+ В кошик'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filtered.map(p => {
              const inCart = cart.includes(p.id);
              return (
                <div key={p.id} style={{ background: 'white', borderRadius: 10, border: '1px solid #e2e8f0', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: 56, height: 56, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Package style={{ width: 24, height: 24, color: '#cbd5e1' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</p>
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontFamily: 'monospace', flexShrink: 0 }}>{p.sku}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <StarRating rating={p.rating} />
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>({p.reviews})</span>
                      <span style={{ fontSize: '0.7rem', background: '#f1f5f9', color: '#64748b', padding: '1px 8px', borderRadius: 999 }}>{p.brand}</span>
                      <span style={{ fontSize: '0.7rem', background: '#eff6ff', color: '#3b82f6', padding: '1px 8px', borderRadius: 999 }}>{p.cat}</span>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>Сумісно: {p.compatible.join(', ')}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>₴ {p.price.toLocaleString()}</p>
                    {p.oldPrice && <p style={{ margin: '1px 0', fontSize: '0.78rem', color: '#94a3b8', textDecoration: 'line-through' }}>₴ {p.oldPrice.toLocaleString()}</p>}
                    <StockBadge stock={p.stock} />
                    <button
                      onClick={() => addToCart(p.id)}
                      style={{ marginTop: 6, padding: '5px 16px', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, background: inCart ? '#f0fdf4' : '#3b82f6', color: inCart ? '#16a34a' : 'white' }}
                    >
                      {inCart ? '✓ Додано' : '+ В кошик'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
            <Package style={{ width: 48, height: 48, margin: '0 auto 1rem', opacity: 0.3 }} />
            <p style={{ fontWeight: 600 }}>Товарів не знайдено</p>
            <p style={{ fontSize: '0.875rem' }}>Спробуйте змінити фільтри або пошуковий запит</p>
          </div>
        )}
      </div>
    </div>
  );
}
