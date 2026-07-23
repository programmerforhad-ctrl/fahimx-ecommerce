'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

const STATUS_COLORS = {
  Pending: 'bg-gray-200',
  Processing: 'bg-blue-100',
  Shipped: 'bg-yellow-100',
  Delivered: 'bg-green-100',
  Cancelled: 'bg-red-100',
};

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const { t, pick } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders(data || []);
        setLoading(false);
      });
  }, [user]);

  if (authLoading || loading) return <div className="max-w-4xl mx-auto px-4 py-10">{pick('Loading...', 'লোড হচ্ছে...')}</div>;

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="mb-4">{pick('Please log in to see your orders.', 'অর্ডার দেখতে লগইন করুন।')}</p>
        <Link href="/login" className="underline">{t('login')}</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{t('myOrders')}</h1>
      {orders.length === 0 ? (
        <p className="opacity-50">{pick('No orders yet.', 'এখনো কোনো অর্ডার নেই।')}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((o) => (
            <div key={o.id} className="border border-black/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="font-mono font-bold">#{o.order_number}</p>
                <span className={`px-2 py-1 text-xs rounded ${STATUS_COLORS[o.status]}`}>{o.status}</span>
              </div>
              <p className="text-sm opacity-70 mb-2">{new Date(o.created_at).toLocaleString()}</p>
              <ul className="text-sm mb-2">
                {o.order_items.map((it) => (
                  <li key={it.id}>{it.product_name} × {it.quantity} {it.color && `(${it.color})`} {it.size && `[${it.size}]`}</li>
                ))}
              </ul>
              <p className="font-semibold">{t('total')}: ৳{o.total}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
