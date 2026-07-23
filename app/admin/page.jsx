'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      const [{ data: orders }, { count: productCount }, { data: lowStock }] = await Promise.all([
        supabase.from('orders').select('total, status, created_at'),
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('id, name_en, stock').lte('stock', 5).order('stock'),
      ]);

      const totalSales = (orders || []).reduce((s, o) => s + Number(o.total), 0);
      const totalOrders = (orders || []).length;
      const pending = (orders || []).filter((o) => o.status === 'Pending').length;

      setStats({ totalSales, totalOrders, pending, productCount, lowStock: lowStock || [] });
    };
    load();
  }, []);

  if (!stats) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <Stat label="Total Sales" value={`৳${stats.totalSales}`} />
        <Stat label="Total Orders" value={stats.totalOrders} />
        <Stat label="Pending Orders" value={stats.pending} />
        <Stat label="Products" value={stats.productCount} />
      </div>

      <h2 className="font-bold mb-2">Low Stock (≤5)</h2>
      {stats.lowStock.length === 0 ? (
        <p className="opacity-50 text-sm">All good — no low stock products.</p>
      ) : (
        <ul className="text-sm flex flex-col gap-1">
          {stats.lowStock.map((p) => (
            <li key={p.id} className="flex justify-between border-b border-black/10 py-1">
              <span>{p.name_en}</span>
              <span className="font-bold text-red-600">{p.stock} left</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="border border-black/10 p-4">
      <p className="text-xs opacity-60">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
