'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import ProductCard from '@/components/ProductCard';

export default function HomePage() {
  const { t, pick } = useLanguage();
  const { categories, settings } = useSiteSettings();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(8)
      .then(({ data }) => setProducts(data || []));
  }, []);

  return (
    <div>
      <section className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold mb-4">
            {settings?.company_name || 'FahimX & Co.'}
          </h1>
          <p className="opacity-80 mb-6">
            {pick('Quality products, delivered to your door.', 'মানসম্পন্ন পণ্য, আপনার দরজায় পৌঁছে দেওয়া হবে।')}
          </p>
          <Link href="/products" className="inline-block bg-white text-black px-6 py-2 font-medium">
            {t('allProducts')}
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-10">
        <h2 className="text-xl font-bold mb-4">{t('categories')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories?.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="border border-black/10 hover:border-black text-center py-8 font-medium transition-colors"
            >
              {pick(c.name_en, c.name_bn)}
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{pick('New Arrivals', 'নতুন পণ্য')}</h2>
          <Link href="/products" className="text-sm underline">{t('allProducts')}</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {products.length === 0 && (
          <p className="opacity-50 text-sm">{pick('No products yet — add some from the admin panel.', 'এখনো কোনো পণ্য নেই — অ্যাডমিন প্যানেল থেকে যোগ করুন।')}</p>
        )}
      </section>
    </div>
  );
}
