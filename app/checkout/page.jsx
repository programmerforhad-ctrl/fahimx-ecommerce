'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { t, pick } = useLanguage();
  const { user } = useAuth();
  const { deliveryCharges } = useSiteSettings();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: '', mobile: '', address: '', district: '', areaThana: '', notes: '', email: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const charge = deliveryCharges?.find((d) => d.district === form.district)?.charge ?? 0;
  const total = subtotal + Number(charge);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: user?.id || null,
          ...form,
          items: items.map((i) => ({ productId: i.productId, qty: i.qty, color: i.color, size: i.size })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      clearCart();
      router.push(`/checkout/success?order=${data.order.order_number}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return <div className="max-w-2xl mx-auto px-4 py-16 text-center">{pick('Your cart is empty.', 'আপনার কার্ট খালি।')}</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{t('checkout')}</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input required placeholder={`${t('fullName')} *`} value={form.fullName} onChange={handleChange('fullName')} className="border border-black/20 px-3 py-2" />
        <input required placeholder={`${t('mobile')} *`} value={form.mobile} onChange={handleChange('mobile')} className="border border-black/20 px-3 py-2" />
        <textarea required placeholder={`${t('address')} *`} value={form.address} onChange={handleChange('address')} rows={2} className="border border-black/20 px-3 py-2" />

        <select required value={form.district} onChange={handleChange('district')} className="border border-black/20 px-3 py-2">
          <option value="">{`${t('district')} *`}</option>
          {deliveryCharges?.map((d) => (
            <option key={d.district} value={d.district}>{d.district} — ৳{d.charge}</option>
          ))}
        </select>

        <input required placeholder={`${t('areaThana')} *`} value={form.areaThana} onChange={handleChange('areaThana')} className="border border-black/20 px-3 py-2" />
        <textarea placeholder={t('orderNotes')} value={form.notes} onChange={handleChange('notes')} rows={2} className="border border-black/20 px-3 py-2" />
        <input type="email" placeholder={t('email')} value={form.email} onChange={handleChange('email')} className="border border-black/20 px-3 py-2" />

        <div className="border border-black/10 p-4 flex flex-col gap-1 text-sm">
          <div className="flex justify-between"><span>{t('subtotal')}</span><span>৳{subtotal}</span></div>
          <div className="flex justify-between"><span>{t('deliveryCharge')}</span><span>৳{charge}</span></div>
          <div className="flex justify-between font-bold text-base border-t border-black/10 pt-1 mt-1"><span>{t('total')}</span><span>৳{total}</span></div>
          <p className="mt-2 font-medium">{t('cashOnDelivery')}</p>
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button disabled={loading} className="bg-black text-white py-3 font-medium disabled:opacity-50">
          {loading ? pick('Placing order...', 'অর্ডার প্লেস হচ্ছে...') : t('placeOrder')}
        </button>
      </form>
    </div>
  );
}
