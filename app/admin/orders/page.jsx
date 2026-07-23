'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');

  const load = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    setOrders(data || []);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await supabase.from('orders').update({ status }).eq('id', id);
    load();
  };

  const filtered = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border border-black/20 px-3 py-2 text-sm">
          <option>All</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-4">
        {filtered.map((o) => (
          <div key={o.id} className="border border-black/10 p-4">
            <div className="flex flex-wrap justify-between gap-2 mb-2">
              <div>
                <p className="font-mono font-bold">#{o.order_number}</p>
                <p className="text-sm">{o.full_name} · {o.mobile}</p>
                <p className="text-xs opacity-60">{o.address}, {o.area_thana}, {o.district}</p>
                {o.email && <p className="text-xs opacity-60">{o.email}</p>}
                {o.notes && <p className="text-xs opacity-60 italic">Note: {o.notes}</p>}
              </div>
              <select
                value={o.status}
                onChange={(e) => updateStatus(o.id, e.target.value)}
                className="border border-black/20 px-2 py-1 h-fit text-sm"
              >
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <ul className="text-sm mb-2">
              {o.order_items.map((it) => (
                <li key={it.id}>{it.product_name} × {it.quantity} {it.color && `(${it.color})`} {it.size && `[${it.size}]`} — ৳{it.price}</li>
              ))}
            </ul>
            <div className="flex justify-between text-sm font-medium">
              <span>Delivery: ৳{o.delivery_charge}</span>
              <span>Total: ৳{o.total}</span>
            </div>
            <p className="text-xs opacity-50 mt-1">{new Date(o.created_at).toLocaleString()}</p>
          </div>
        ))}
        {filtered.length === 0 && <p className="opacity-50 text-sm">No orders.</p>}
      </div>
    </div>
  );
}
