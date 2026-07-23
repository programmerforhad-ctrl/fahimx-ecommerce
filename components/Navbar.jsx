'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Search, User, Globe, Menu, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';

export default function Navbar() {
  const { t, pick, toggleLang, lang } = useLanguage();
  const { count } = useCart();
  const { user, isAdmin, signOut } = useAuth();
  const { settings, categories } = useSiteSettings();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const doSearch = (e) => {
    e.preventDefault();
    if (query.trim()) router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="border-b border-black/10 sticky top-0 bg-white z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          {settings?.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.logo_url} alt="logo" className="h-9 w-9 object-contain" />
          ) : (
            <div className="h-9 w-9 bg-black" />
          )}
          <span className="font-bold text-lg hidden sm:block">
            {settings?.company_name || 'FahimX & Co.'}
          </span>
        </Link>

        <form onSubmit={doSearch} className="flex-1 hidden md:flex items-center border border-black/20 focus-within:border-black px-3 py-1.5">
          <Search size={16} className="opacity-50 mr-2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search')}
            className="w-full outline-none text-sm bg-transparent"
          />
        </form>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
          <Link href="/">{t('home')}</Link>
          <Link href="/products">{t('allProducts')}</Link>
          {categories?.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`}>
              {pick(c.name_en, c.name_bn)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 ml-auto">
          <button onClick={toggleLang} className="flex items-center gap-1 text-xs border border-black/20 px-2 py-1" title="Language">
            <Globe size={14} /> {lang === 'bn' ? 'বাং' : 'EN'}
          </button>

          <Link href="/cart" className="relative">
            <ShoppingCart size={20} />
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          <div className="relative group">
            <button className="flex items-center gap-1">
              <User size={20} />
            </button>
            <div className="absolute right-0 top-full pt-2 hidden group-hover:block">
              <div className="bg-white border border-black/10 shadow-lg w-44 text-sm py-2">
                {user ? (
                  <>
                    <Link href="/account/orders" className="block px-4 py-2 hover:bg-black/5">{t('myOrders')}</Link>
                    <Link href="/wishlist" className="block px-4 py-2 hover:bg-black/5">{t('wishlist')}</Link>
                    {isAdmin && (
                      <Link href="/admin" className="block px-4 py-2 hover:bg-black/5">{t('admin')}</Link>
                    )}
                    <button onClick={signOut} className="block w-full text-left px-4 py-2 hover:bg-black/5">
                      {t('logout')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="block px-4 py-2 hover:bg-black/5">{t('login')}</Link>
                    <Link href="/register" className="block px-4 py-2 hover:bg-black/5">{t('register')}</Link>
                  </>
                )}
              </div>
            </div>
          </div>

          <button className="lg:hidden" onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-black/10 px-4 py-3 flex flex-col gap-3 text-sm font-medium">
          <form onSubmit={doSearch} className="flex items-center border border-black/20 px-3 py-1.5">
            <Search size={16} className="opacity-50 mr-2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search')}
              className="w-full outline-none text-sm bg-transparent"
            />
          </form>
          <Link href="/" onClick={() => setMenuOpen(false)}>{t('home')}</Link>
          <Link href="/products" onClick={() => setMenuOpen(false)}>{t('allProducts')}</Link>
          {categories?.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} onClick={() => setMenuOpen(false)}>
              {pick(c.name_en, c.name_bn)}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
