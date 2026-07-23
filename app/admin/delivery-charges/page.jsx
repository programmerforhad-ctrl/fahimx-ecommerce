'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import { Trash2, Plus } from 'lucide-react';

export default function AdminDeliveryChargesPage() {
  const { deliveryCharges, refresh } = useSiteSettings();
  const [form, setForm] = useState({ district: '', charge: '' });
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    await supabase.from('delivery_charges').upsert(
      { district: form.district.trim(), charge: Number(form.charge) },
      { onConflict: 'district' }
    );
    setForm({ district: '', charge: '' });
    setSaving(false);
    refresh();
  };

  const handleDelete = async (id) => {
    await supabase.from('delivery_charges').delete().eq('id', id);
    refresh();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Delivery Charges</h1>
      <p className="text-sm opacity-60 mb-6">
        These districts appear as options at checkout — the customer selects one and the charge is applied automatically.
      </p>

      <form onSubmit={handleAdd} className="flex gap-3 mb-6 max-w-md">
        <input required placeholder="District name" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="border border-black/20 px-3 py-2 flex-1" />
        <input required type="number" step="0.01" placeholder="Charge ৳" value={form.charge} onChange={(e) => setForm({ ...form, charge: e.target.value })} className="border border-black/20 px-3 py-2 w-28" />
        <button disabled={saving} className="bg-black text-white px-4 flex items-center gap-1"><Plus size={16} /></button>
      </form>

      <div className="flex flex-col gap-2 max-w-md">
        {deliveryCharges?.map((d) => (
          <div key={d.id} className="flex items-center justify-between border border-black/10 p-3">
            <span>{d.district}</span>
            <div className="flex items-center gap-3">
              <span className="font-medium">৳{d.charge}</span>
              <button onClick={() => handleDelete(d.id)}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
