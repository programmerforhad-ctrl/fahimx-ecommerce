'use client';
import Link from 'next/link';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { settings } = useSiteSettings();
  const { t } = useLanguage();

  return (
    <footer className="border-t border-black/10 mt-10">
      <div className="max-w-6xl mx-auto px-4 py-8 grid gap-8 sm:grid-cols-3 text-sm">
        <div>
          <p className="font-bold text-lg mb-2">{settings?.company_name || 'FahimX & Co.'}</p>
          {settings?.address && <p className="opacity-70">{settings.address}</p>}
        </div>
        <div className="flex flex-col gap-1">
          {settings?.phone && <p>📞 {settings.phone}</p>}
          {settings?.email && <p>✉️ {settings.email}</p>}
          {settings?.whatsapp_number && <p>💬 WhatsApp: {settings.whatsapp_number}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <Link href="/">{t('home')}</Link>
          <Link href="/products">{t('allProducts')}</Link>
          <div className="flex gap-3 mt-2">
            {settings?.facebook_url && (
              <a href={settings.facebook_url} target="_blank" rel="noreferrer">Facebook</a>
            )}
            {settings?.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noreferrer">Instagram</a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-black/10 text-center text-xs py-4 opacity-70">
        © {new Date().getFullYear()} {settings?.copyright_text || 'FahimX & Co. — All Rights Reserved'}
      </div>
    </footer>
  );
}
