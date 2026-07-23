'use client';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { Trash2 } from 'lucide-react';

export default function CartPage() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const { t, pick, lang } = useLanguage();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="mb-4">{pick('Your cart is empty.', 'আপনার কার্ট খালি।')}</p>
        <Link href="/products" className="underline">{t('allProducts')}</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{t('cart')}</h1>
      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div key={`${item.productId}${item.color}${item.size}`} className="flex items-center gap-4 border-b border-black/10 pb-4">
            <div className="w-20 h-20 bg-black/5 shrink-0">
              {item.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium">{lang === 'bn' ? item.name_bn : item.name_en}</p>
              <p className="text-xs opacity-70">
                {item.color && `${t('color')}: ${item.color}`} {item.size && ` / ${t('size')}: ${item.size}`}
              </p>
              <p className="font-semibold mt-1">৳{item.price}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQty(item, item.qty - 1)} className="border border-black/20 w-7 h-7">-</button>
              <span className="w-6 text-center">{item.qty}</span>
              <button onClick={() => updateQty(item, item.qty + 1)} className="border border-black/20 w-7 h-7">+</button>
            </div>
            <button onClick={() => removeItem(item)} className="opacity-60 hover:opacity-100">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <div className="w-full sm:w-72 flex flex-col gap-2">
          <div className="flex justify-between font-medium">
            <span>{t('subtotal')}</span>
            <span>৳{subtotal}</span>
          </div>
          <Link href="/checkout" className="bg-black text-white text-center py-2.5 font-medium mt-2">
            {t('checkout')}
          </Link>
        </div>
      </div>
    </div>
  );
}
