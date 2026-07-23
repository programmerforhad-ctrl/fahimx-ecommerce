'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useSiteSettings } from '@/context/SiteSettingsContext';

export default function AdminSettingsPage() {
  const { settings, refresh } = useSiteSettings();
  const [form, setForm] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  if (!form) return <p>Loading...</p>;

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const path = `logo-${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from('product-images').upload(path, file);
    if (!error) {
      const { data } = supabase.storage.from('product-images').getPublicUrl(path);
      setForm({ ...form, logo_url: data.publicUrl });
    }
    setUploading(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { id, ...rest } = form;
    await supabase.from('site_settings').update(rest).eq('id', 1);
    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
    refresh();
  };

  const field = (key, label, type = 'text') => (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium">{label}</label>
      <input
        type={type}
        value={form[key] || ''}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="border border-black/20 px-3 py-2"
      />
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Site Settings</h1>
      <form onSubmit={handleSave} className="flex flex-col gap-4 max-w-lg">
        {field('company_name', 'Company Name')}

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Logo</label>
          <div className="flex items-center gap-3">
            {form.logo_url && <img src={form.logo_url} alt="logo" className="h-12 w-12 object-contain border border-black/10" />}
            <input type="file" accept="image/*" onChange={handleLogoUpload} />
          </div>
          {uploading && <p className="text-xs opacity-60">Uploading...</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Primary Color</label>
            <input type="color" value={form.primary_color || '#000000'} onChange={(e) => setForm({ ...form, primary_color: e.target.value })} className="h-10" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Secondary Color</label>
            <input type="color" value={form.secondary_color || '#ffffff'} onChange={(e) => setForm({ ...form, secondary_color: e.target.value })} className="h-10" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Default Language</label>
          <select value={form.default_language || 'bn'} onChange={(e) => setForm({ ...form, default_language: e.target.value })} className="border border-black/20 px-3 py-2">
            <option value="bn">বাংলা (Bangla)</option>
            <option value="en">English</option>
          </select>
        </div>

        {field('phone', 'Phone')}
        {field('email', 'Contact Email', 'email')}
        {field('address', 'Address')}
        {field('whatsapp_number', 'WhatsApp Number')}
        {field('facebook_url', 'Facebook URL')}
        {field('instagram_url', 'Instagram URL')}
        {field('copyright_text', 'Copyright Text')}

        <button disabled={saving} className="bg-black text-white py-2.5 font-medium mt-2 disabled:opacity-50">
          {saving ? 'Saving...' : savedMsg ? 'Saved ✓' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
