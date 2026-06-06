'use client';

import React, { useState } from 'react';
import {
  Search, ShoppingCart, Heart, Star, ChevronRight, Truck, Shield,
  RotateCcw, Phone, Menu, X, MapPin, Tag, Zap, ChevronDown, ArrowRight,
} from 'lucide-react';

// ─── Data ───────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: 'Двигун',       icon: '🔧', count: 2840 },
  { name: 'Гальма',       icon: '🛑', count: 1250 },
  { name: 'Підвіска',     icon: '🔩', count: 980  },
  { name: 'Електрика',    icon: '⚡', count: 1640 },
  { name: 'Фільтри',      icon: '🌀', count: 760  },
  { name: 'Освітлення',   icon: '💡', count: 420  },
  { name: 'Кузов',        icon: '🚗', count: 530  },
  { name: 'Трансмісія',   icon: '⚙️', count: 890  },
];

const FEATURED = [
  { id: 1, name: 'Моторна олива Mobil 5W-30 (4L)',    price: 580,  oldPrice: 720,  rating: 4.8, reviews: 342, badge: 'Хіт',        inStock: true  },
  { id: 2, name: 'Гальмівні диски Brembo (к-т 2шт)', price: 1840, oldPrice: null, rating: 4.9, reviews: 128, badge: 'Преміум',     inStock: true  },
  { id: 3, name: 'Повітряний фільтр Mann C 28 050',   price: 245,  oldPrice: 310,  rating: 4.6, reviews: 89,  badge: 'Знижка -21%', inStock: true  },
  { id: 4, name: 'Свічки NGK Iridium (к-т 4шт)',      price: 960,  oldPrice: null, rating: 4.7, reviews: 215, badge: 'Рекомендуємо',inStock: true  },
  { id: 5, name: 'Масляний фільтр Bosch F026407006',   price: 185,  oldPrice: 230,  rating: 4.5, reviews: 67,  badge: 'Знижка',     inStock: true  },
  { id: 6, name: 'Антифриз G12+ Febi (5L)',            price: 340,  oldPrice: null, rating: 4.8, reviews: 193, badge: 'Новинка',    inStock: false },
];

const BRANDS = ['Bosch', 'Mann', 'NGK', 'Brembo', 'Mobil', 'Febi', 'LuK', 'SKF'];

const BENEFITS = [
  { icon: Truck,    title: 'Безкоштовна доставка',   sub: 'При замовленні від ₴ 1000' },
  { icon: Shield,   title: 'Гарантія якості',         sub: 'Оригінальні запчастини' },
  { icon: RotateCcw,title: 'Повернення 30 днів',      sub: 'Без зайвих питань' },
  { icon: Phone,    title: 'Підбір запчастин',         sub: 'Консультація безкоштовно' },
];

// ─── Components ─────────────────────────────────────────────────────────────

function Header({ cartCount }: { cartCount: number }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
      {/* Top bar */}
      <div className="bg-rose-600 text-white text-xs py-1.5 text-center font-medium">
        🚚 Безкоштовна доставка при замовленні від ₴ 1000 &nbsp;·&nbsp; Працюємо щодня 8:00–22:00
      </div>
      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-9 h-9 bg-rose-600 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="font-bold text-sm leading-none">AutoParts</p>
            <p className="text-xs text-gray-500">Shop</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex-1 relative max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Пошук за назвою, артикулом або VIN…"
            className="w-full pl-9 pr-20 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
          />
          <button className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-rose-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-700 transition-colors">
            Знайти
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
          <button className="hidden md:flex items-center gap-1 text-sm text-gray-600 hover:text-rose-600 transition-colors">
            <MapPin className="w-4 h-4" />
            <span className="hidden lg:inline">Київ</span>
          </button>
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
            <Heart className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
            <ShoppingCart className="w-5 h-5 text-gray-600" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {/* Nav */}
      <nav className="hidden md:block border-t">
        <div className="max-w-7xl mx-auto px-4 py-2 flex gap-6 text-sm font-medium text-gray-700">
          {['Каталог', 'Бренди', 'Акції', 'Новинки', 'Блог', 'Підбір за авто'].map(item => (
            <button key={item} className="hover:text-rose-600 transition-colors flex items-center gap-1 py-1">
              {item}
              {item === 'Каталог' && <ChevronDown className="w-3.5 h-3.5 opacity-60" />}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}

function HeroBanner() {
  return (
    <section className="bg-gradient-to-br from-rose-600 via-rose-700 to-rose-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-14 md:py-20 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            <Tag className="w-4 h-4" />
            Розпродаж — до -40% на фільтри
          </div>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
            Автозапчастини<br />
            <span className="text-rose-200">швидко й надійно</span>
          </h1>
          <p className="text-rose-100 text-lg mb-8 max-w-md">
            Понад 50 000 найменувань. Оригінальні запчастини та аналоги від провідних виробників.
            Доставка по всій Україні за 1–2 дні.
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="bg-white text-rose-700 font-bold px-7 py-3 rounded-xl hover:bg-rose-50 transition-colors flex items-center gap-2">
              Перейти до каталогу <ArrowRight className="w-4 h-4" />
            </button>
            <button className="border border-white/40 text-white font-semibold px-7 py-3 rounded-xl hover:bg-white/10 transition-colors">
              Підбір за VIN
            </button>
          </div>
          {/* Stats */}
          <div className="flex gap-8 mt-10 pt-6 border-t border-white/20">
            {[['50 000+', 'Запчастин'], ['15 000+', 'Клієнтів'], ['99%', 'Задоволених']].map(([val, label]) => (
              <div key={label}>
                <p className="text-2xl font-bold">{val}</p>
                <p className="text-rose-200 text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>
        {/* Illustration */}
        <div className="flex-shrink-0 w-72 h-56 md:w-96 md:h-72 bg-white/10 rounded-3xl flex items-center justify-center border border-white/20">
          <div className="text-center">
            <div className="text-7xl mb-4">🚗</div>
            <p className="text-white/60 text-sm">Підберіть запчастини<br />за маркою авто</p>
            <button className="mt-4 bg-white/20 hover:bg-white/30 transition-colors text-white text-sm font-semibold px-5 py-2 rounded-lg">
              Обрати авто
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function CategoryGrid() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Категорії</h2>
        <button className="text-rose-600 text-sm font-semibold flex items-center gap-1 hover:underline">
          Всі категорії <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.name}
            className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-xl hover:border-rose-400 hover:shadow-md transition-all group"
          >
            <span className="text-3xl group-hover:scale-110 transition-transform">{cat.icon}</span>
            <span className="text-xs font-semibold text-center leading-tight">{cat.name}</span>
            <span className="text-[10px] text-gray-400">{cat.count.toLocaleString()} тов.</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map((s) => (
        <Star
          key={s}
          className={`w-3 h-3 ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
        />
      ))}
    </div>
  );
}

function ProductCard({ product, onAddToCart }: { product: typeof FEATURED[0]; onAddToCart: () => void }) {
  const [wished, setWished] = useState(false);
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition-all group flex flex-col">
      {/* Image placeholder */}
      <div className="relative aspect-square bg-gray-50 flex items-center justify-center">
        <div className="text-6xl opacity-30">📦</div>
        {/* Badge */}
        <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full ${
          product.badge === 'Хіт' ? 'bg-red-500 text-white' :
          product.badge === 'Преміум' ? 'bg-amber-500 text-white' :
          product.badge === 'Новинка' ? 'bg-blue-500 text-white' :
          'bg-green-500 text-white'
        }`}>
          {product.badge}
        </span>
        {product.oldPrice && (
          <span className="absolute top-3 right-3 bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full">
            -{discount}%
          </span>
        )}
        {/* Wishlist */}
        <button
          className="absolute bottom-3 right-3 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => setWished(!wished)}
        >
          <Heart className={`w-4 h-4 ${wished ? 'fill-rose-500 text-rose-500' : 'text-gray-400'}`} />
        </button>
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <p className="text-sm font-semibold leading-snug line-clamp-2">{product.name}</p>
        <div className="flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-xs text-gray-400">({product.reviews})</span>
        </div>
        <div className="flex items-end gap-2 mt-auto pt-1">
          <span className="text-xl font-bold text-gray-900">₴ {product.price.toLocaleString()}</span>
          {product.oldPrice && (
            <span className="text-sm text-gray-400 line-through mb-0.5">₴ {product.oldPrice.toLocaleString()}</span>
          )}
        </div>
        {product.inStock ? (
          <p className="text-xs text-emerald-600 font-medium">✓ В наявності</p>
        ) : (
          <p className="text-xs text-orange-500 font-medium">⏳ Під замовлення</p>
        )}
        <button
          onClick={onAddToCart}
          disabled={!product.inStock}
          className="mt-1 w-full bg-rose-600 text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          {product.inStock ? 'В кошик' : 'Повідомити'}
        </button>
      </div>
    </div>
  );
}

function BrandStrip() {
  return (
    <section className="border-y border-gray-100 py-8 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-center text-sm text-gray-400 font-medium mb-6">Офіційні партнери провідних виробників</p>
        <div className="flex flex-wrap justify-center gap-6">
          {BRANDS.map((b) => (
            <div
              key={b}
              className="w-24 h-12 bg-white rounded-xl border border-gray-200 flex items-center justify-center text-sm font-bold text-gray-500 hover:border-rose-300 hover:text-rose-600 cursor-pointer transition-all"
            >
              {b}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenefitsBar() {
  return (
    <section className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {BENEFITS.map((b) => (
          <div key={b.title} className="flex items-start gap-4">
            <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <b.icon className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <p className="font-semibold text-sm">{b.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{b.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12 mt-12">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold">AutoParts Shop</span>
          </div>
          <p className="text-sm leading-relaxed">Інтернет-магазин автозапчастин. Понад 50 000 найменувань для будь-якого авто.</p>
        </div>
        {[
          { title: 'Каталог', links: ['Двигун', 'Гальма', 'Підвіска', 'Електрика', 'Фільтри'] },
          { title: 'Покупцям', links: ['Доставка і оплата', 'Повернення', 'Гарантія', 'Підбір за VIN', 'Порівняти'] },
          { title: 'Компанія', links: ['Про нас', 'Контакти', 'Партнерство', 'Вакансії', 'Блог'] },
        ].map((col) => (
          <div key={col.title}>
            <p className="text-white font-semibold mb-4 text-sm">{col.title}</p>
            <ul className="space-y-2 text-sm">
              {col.links.map(l => (
                <li key={l}>
                  <button className="hover:text-white transition-colors">{l}</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <p>© 2024 AutoParts Shop. Всі права захищені.</p>
        <p>Розроблено на платформі B2C Shell · <span className="text-rose-400">port :3010</span></p>
      </div>
    </footer>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function B2CHomePage() {
  const [cartCount, setCartCount] = useState(0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header cartCount={cartCount} />
      <HeroBanner />
      <BenefitsBar />
      <CategoryGrid />

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Популярні товари</h2>
            <p className="text-sm text-gray-500 mt-0.5">Найкращі пропозиції цього тижня</p>
          </div>
          <button className="text-rose-600 text-sm font-semibold flex items-center gap-1 hover:underline">
            Всі товари <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {FEATURED.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={() => setCartCount(c => c + 1)}
            />
          ))}
        </div>
      </section>

      <BrandStrip />

      {/* VIN Lookup Banner */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 text-white">
          <div className="text-6xl flex-shrink-0">🔍</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">Підбір запчастин за VIN-кодом</h2>
            <p className="text-gray-300 mb-6">Введіть VIN-код вашого автомобіля і ми підберемо сумісні запчастини автоматично</p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md">
              <input
                type="text"
                placeholder="Введіть VIN-код (17 символів)"
                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-rose-400 text-sm font-mono"
                maxLength={17}
              />
              <button className="bg-rose-600 hover:bg-rose-700 transition-colors font-semibold px-6 py-3 rounded-xl whitespace-nowrap">
                Підібрати
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
