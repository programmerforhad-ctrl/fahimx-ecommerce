'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import ProductCard from '@/components/ProductCard';

export default function CategoryPage({ params }) {
  const { slug } = params;
  const { pick } = useLanguage();
  const { categories } = useSiteSettings();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const category = categories?.find((c) => c.slug === slug);

  useEffect(() => {
    if (!category) return;
    supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .eq('category_id', category.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setProducts(data || []);
        setLoading(false);
      });
  }, [category]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">
        {category ? pick(category.name_en, category.name_bn) : slug}
      </h1>
      {loading ? (
        <p className="opacity-50">{pick('Loading...', 'লোড হচ্ছে...')}</p>
      ) : products.length === 0 ? (
        <p className="opacity-50">{pick('No products in this category yet.', 'এই ক্যাটাগরিতে এখনো কোনো পণ্য নেই।')}</p>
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
