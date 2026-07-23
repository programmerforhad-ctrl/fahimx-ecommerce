'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import { Trash2, Pencil, Plus, X } from 'lucide-react';

const emptyForm = {
  id: null,
  name_en: '', name_bn: '', description_en: '', description_bn: '',
  price: '', discount_price: '', category_id: '', stock: 0,
  colors: '', sizes: '', images: [], is_active: true,
};

export default function AdminProductsPage() {
  const { categories } = useSiteSettings();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    setProducts(data || []);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => setForm({ ...emptyForm });
  const openEdit = (p) => setForm({
    ...p,
    colors: (p.colors || []).join(', '),
    sizes: (p.sizes || []).join(', '),
  });

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    const urls = [];
    for (const file of files) {
      const path = `${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('product-images').upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(path);
        urls.push(data.publicUrl);
      }
    }
    setForm((f) => ({ ...f, images: [...(f.images || []), ...urls] }));
    setUploading(false);
  };

  const removeImage = (url) => {
    setForm((f) => ({ ...f, images: f.images.filter((i) => i !== url) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name_en: form.name_en,
      name_bn: form.name_bn,
      description_en: form.description_en,
      description_bn: form.description_bn,
      price: Number(form.price),
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      category_id: form.category_id || null,
      stock: Number(form.stock),
      colors: form.colors ? form.colors.split(',').map((c) => c.trim()).filter(Boolean) : [],
      sizes: form.sizes ? form.sizes.split(',').map((s) => s.trim()).filter(Boolean) : [],
      images: form.images,
      is_active: form.is_active,
    };

    if (form.id) {
      await supabase.from('products').update(payload).eq('id', form.id);
    } else {
      await supabase.from('products').insert(payload);
    }
    setSaving(false);
    setForm(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await supabase.from('products').delete().eq('id', id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <button onClick={openNew} className="bg-black text-white px-4 py-2 flex items-center gap-1 text-sm">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {products.map((p) => (
          <div key={p.id} className="flex items-center gap-3 border border-black/10 p-3">
            <div className="w-12 h-12 bg-black/5 shrink-0">
              {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{p.name_en}</p>
              <p className="text-xs opacity-60">৳{p.price} · stock {p.stock} · {p.is_active ? 'active' : 'hidden'}</p>
            </div>
            <button onClick={() => openEdit(p)} className="p-2"><Pencil size={16} /></button>
            <button onClick={() => handleDelete(p.id)} className="p-2"><Trash2 size={16} /></button>
          </div>
        ))}
        {products.length === 0 && <p className="opacity-50 text-sm">No products yet.</p>}
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white max-w-lg w-full p-6 flex flex-col gap-3 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg">{form.id ? 'Edit Product' : 'New Product'}</h2>
              <button type="button" onClick={() => setForm(null)}><X size={20} /></button>
            </div>

            <input required placeholder="Name (English)" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="border border-black/20 px-3 py-2" />
            <input required placeholder="Name (Bangla)" value={form.name_bn} onChange={(e) => setForm({ ...form, name_bn: e.target.value })} className="border border-black/20 px-3 py-2" />

            <textarea placeholder="Description (English)" value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} rows={2} className="border border-black/20 px-3 py-2" />
            <textarea placeholder="Description (Bangla)" value={form.description_bn} onChange={(e) => setForm({ ...form, description_bn: e.target.value })} rows={2} className="border border-black/20 px-3 py-2" />

            <div className="grid grid-cols-2 gap-3">
              <input required type="number" step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border border-black/20 px-3 py-2" />
              <input type="number" step="0.01" placeholder="Discount Price (optional)" value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} className="border border-black/20 px-3 py-2" />
            </div>

            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="border border-black/20 px-3 py-2">
              <option value="">-- Category --</option>
              {categories?.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
            </select>

            <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="border border-black/20 px-3 py-2" />
            <input placeholder="Colors (comma separated, e.g. Black, White, Red)" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="border border-black/20 px-3 py-2" />
            <input placeholder="Sizes (comma separated, e.g. S, M, L, XL)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="border border-black/20 px-3 py-2" />

            <div>
              <p className="text-sm font-medium mb-1">Product Images</p>
              <input type="file" accept="image/*" multiple onChange={handleUpload} />
              {uploading && <p className="text-xs opacity-60">Uploading...</p>}
              <div className="flex gap-2 flex-wrap mt-2">
                {form.images?.map((url) => (
                  <div key={url} className="relative w-16 h-16">
                    <img src={url} alt="" className="w-full h-full object-cover border border-black/10" />
                    <button type="button" onClick={() => removeImage(url)} className="absolute -top-1 -right-1 bg-black text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">×</button>
                  </div>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Visible on site
            </label>

            <button disabled={saving} className="bg-black text-white py-2.5 font-medium mt-2 disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
