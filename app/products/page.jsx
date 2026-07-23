'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useLanguage } from '@/context/LanguageContext';
import ProductCard from '@/components/ProductCard';

function AllProductsInner() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const { t, pick } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let query = supabase.from('products').select('*').eq('is_active', true);
    if (q) {
      query = query.or(`name_en.ilike.%${q}%,name_bn.ilike.%${q}%`);
    }
    query.order('created_at', { ascending: false }).then(({ data }) => {
      setProducts(data || []);
      setLoading(false);
    });
  }, [q]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">{t('allProducts')}</h1>
      {q && (
        <p className="text-sm opacity-70 mb-4">
          {pick(`Search results for "${q}"`, `"${q}" এর জন্য অনুসন্ধান ফলাফল`)}
        </p>
      )}
      {loading ? (
        <p className="opacity-50">{pick('Loading...', 'লোড হচ্ছে...')}</p>
      ) : products.length === 0 ? (
        <p className="opacity-50">{pick('No products found.', 'কোনো পণ্য পাওয়া যায়নি।')}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AllProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-8">Loading...</div>}>
      <AllProductsInner />
    </Suspense>
  );
}
