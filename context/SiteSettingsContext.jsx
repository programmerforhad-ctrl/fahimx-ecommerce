'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [deliveryCharges, setDeliveryCharges] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const [s, c, d] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).single(),
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('delivery_charges').select('*').order('district'),
    ]);
    if (s.data) setSettings(s.data);
    if (c.data) setCategories(c.data);
    if (d.data) setDeliveryCharges(d.data);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (settings) {
      document.documentElement.style.setProperty('--color-primary', settings.primary_color || '#000000');
      document.documentElement.style.setProperty('--color-secondary', settings.secondary_color || '#ffffff');
    }
  }, [settings]);

  return (
    <SiteSettingsContext.Provider
      value={{ settings, categories, deliveryCharges, loading, refresh }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export const useSiteSettings = () => useContext(SiteSettingsContext);
