'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import ProductCard from '@/components/ProductCard';

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { t, pick } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    supabase
      .from('wishlist')
      .select('product_id, products(*)')
      .eq('customer_id', user.id)
      .then(({ data }) => {
        setProducts((data || []).map((w) => w.products).filter(Boolean));
        setLoading(false);
      });
  }, [user]);

  if (authLoading || loading) return <div className="max-w-6xl mx-auto px-4 py-10">{pick('Loading...', 'লোড হচ্ছে...')}</div>;

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="mb-4">{pick('Please log in to see your wishlist.', 'উইশলিস্ট দেখতে লগইন করুন।')}</p>
        <Link href="/login" className="underline">{t('login')}</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{t('wishlist')}</h1>
      {products.length === 0 ? (
        <p className="opacity-50">{pick('Your wishlist is empty.', 'উইশলিস্ট খালি।')}</p>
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
