"use client";

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { customerFetch, getCustomerToken } from '@/lib/api';

type Order = { id: number; code: string; status: string; totalAmount: number | string; createdAt: string; items: { motorcycleName: string; colorName: string; quantity: number }[] };
const names: Record<string, string> = { PENDING_CONFIRMATION: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPING: 'Đang giao', COMPLETED: 'Hoàn tất', CANCELLED: 'Đã hủy' };
const vnd = (value: number | string) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value));
export default function StoreOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    const response = await customerFetch(`/orders${filter ? `?status=${filter}` : ''}`);
    if (response.status === 401) { router.replace('/tai-khoan/dang-nhap?next=%2Fdon-hang'); return; }
    if (!response.ok) { setError('Chưa tải được đơn hàng.'); return; }
    setOrders(await response.json() as Order[]); setError('');
  }, [filter, router]);
  // This effect starts a network request; state updates happen after its response.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (!getCustomerToken()) router.replace('/tai-khoan/dang-nhap?next=%2Fdon-hang'); else void load(); }, [load, router]);
  return <div className="mx-auto max-w-4xl"><p className="text-xs font-black uppercase tracking-wider text-vf-blue">Tài khoản khách hàng</p><h1 className="mt-2 text-3xl font-black">Đơn hàng của tôi</h1>
    <label className="mt-5 inline-flex items-center gap-3 text-sm font-bold">Lọc trạng thái<select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3"><option value="">Tất cả</option>{Object.entries(names).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    <div className="mt-5 space-y-3">{orders.map((order) => <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between"><div><p className="font-extrabold text-slate-950">{order.code}</p><p className="mt-1 text-sm text-slate-500">{new Date(order.createdAt).toLocaleString('vi-VN')} · {names[order.status] || order.status}</p><p className="mt-2 line-clamp-1 text-sm text-slate-600">{order.items.map((item) => `${item.motorcycleName} (${item.colorName}) × ${item.quantity}`).join(', ')}</p></div><div className="mt-3 flex items-center justify-between gap-4 sm:mt-0"><strong>{vnd(order.totalAmount)}</strong><Link href={`/don-hang/${order.id}`} className="inline-flex min-h-10 items-center rounded-lg bg-blue-50 px-3 text-sm font-bold text-vf-blue">Chi tiết</Link></div></article>)}
    </div>{!orders.length && !error && <p className="mt-6 rounded-2xl bg-white p-6 text-center text-slate-600">Chưa có đơn hàng ở trạng thái này.</p>}
  </div>;
}
