'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { CheckCircle } from 'lucide-react';

function SuccessInner() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order');
  const { t, pick } = useLanguage();

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <CheckCircle size={56} className="mx-auto mb-4" />
      <h1 className="text-2xl font-bold mb-2">{t('orderConfirmed')}</h1>
      {orderNumber && (
        <p className="mb-2">
          {pick('Order Number:', 'অর্ডার নাম্বার:')} <span className="font-mono font-bold">{orderNumber}</span>
        </p>
      )}
      <p className="opacity-70 mb-6">{t('cashOnDelivery')}</p>
      <Link href="/products" className="underline">{t('allProducts')}</Link>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="max-w-lg mx-auto px-4 py-20 text-center">Loading...</div>}>
      <SuccessInner />
    </Suspense>
  );
}
