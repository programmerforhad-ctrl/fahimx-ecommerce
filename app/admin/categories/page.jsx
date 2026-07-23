'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import { Trash2, Plus } from 'lucide-react';

export default function AdminCategoriesPage() {
  const { categories, refresh } = useSiteSettings();
  const [form, setForm] = useState({ name_en: '', name_bn: '', slug: '' });
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    const slug = form.slug || form.name_en.toLowerCase().trim().replace(/\s+/g, '-');
    await supabase.from('categories').insert({ ...form, slug, sort_order: (categories?.length || 0) + 1 });
    setForm({ name_en: '', name_bn: '', slug: '' });
    setSaving(false);
    refresh();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category? Products in it will become uncategorized.')) return;
    await supabase.from('categories').delete().eq('id', id);
    refresh();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Categories</h1>

      <form onSubmit={handleAdd} className="flex flex-col gap-3 border border-black/10 p-4 mb-6 max-w-md">
        <p className="font-medium flex items-center gap-1"><Plus size={16} /> Add Category</p>
        <input required placeholder="Name (English)" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="border border-black/20 px-3 py-2" />
        <input required placeholder="Name (Bangla)" value={form.name_bn} onChange={(e) => setForm({ ...form, name_bn: e.target.value })} className="border border-black/20 px-3 py-2" />
        <input placeholder="URL slug (auto-generated if blank)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="border border-black/20 px-3 py-2" />
        <button disabled={saving} className="bg-black text-white py-2 font-medium">{saving ? 'Saving...' : 'Add'}</button>
      </form>

      <div className="flex flex-col gap-2 max-w-md">
        {categories?.map((c) => (
          <div key={c.id} className="flex items-center justify-between border border-black/10 p-3">
            <div>
              <p className="font-medium">{c.name_en} / {c.name_bn}</p>
              <p className="text-xs opacity-60">/{c.slug}</p>
            </div>
            <button onClick={() => handleDelete(c.id)}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
