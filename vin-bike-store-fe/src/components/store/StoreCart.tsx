"use client";

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { customerFetch, getCustomerToken } from '@/lib/api';

type CartItem = { id: number; quantity: number; motorcycle: { id: number; name: string; slug: string; price: number | string; quantity: number; images: string[] }; motorcycleColor?: { id: number; color_name: string; price: number | string; quantity: number; image?: string | null } | null };
type Cart = { items: CartItem[] };
const vnd = (amount: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);

export default function StoreCart() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [checkout, setCheckout] = useState({ customerName: '', phone: '', address: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const load = useCallback(async () => {
    const response = await customerFetch('/cart');
    if (response.status === 401) { router.replace('/tai-khoan/dang-nhap?next=%2Fgio-hang'); return; }
    if (!response.ok) { setMessage('Chưa tải được giỏ hàng.'); return; }
    setCart(await response.json() as Cart);
  }, [router]);
  // This effect starts a network request; state updates happen after its response.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (!getCustomerToken()) router.replace('/tai-khoan/dang-nhap?next=%2Fgio-hang'); else void load(); }, [load, router]);
  const updateQuantity = async (itemId: number, quantity: number) => {
    setMessage('');
    const response = await customerFetch(`/cart/items/${itemId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quantity }) });
    const body = await response.json().catch(() => ({})) as { message?: string };
    if (!response.ok) { setMessage(body.message || 'Chưa cập nhật được số lượng.'); return; }
    await load();
  };
  const remove = async (itemId: number) => { const response = await customerFetch(`/cart/items/${itemId}`, { method: 'DELETE' }); if (!response.ok) { setMessage('Chưa thể xóa sản phẩm.'); return; } await load(); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage('');
    const key = idempotencyKey || window.crypto.randomUUID(); setIdempotencyKey(key);
    try {
      const response = await customerFetch('/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...checkout, idempotencyKey: key }) });
      const body = await response.json() as { id?: number; message?: string };
      if (!response.ok || !body.id) throw new Error(body.message || 'Chưa thể tạo đơn hàng.');
      setIdempotencyKey(''); router.push(`/don-hang/${body.id}`);
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Không thể kết nối với cửa hàng.'); }
    finally { setBusy(false); }
  };
  const total = cart?.items.reduce((sum, item) => sum + Number(item.motorcycleColor?.price ?? item.motorcycle.price) * item.quantity, 0) ?? 0;
  if (!cart) return <p className="p-8 text-center text-slate-500">Đang tải giỏ hàng…</p>;
  return <div className="mx-auto max-w-5xl">
    <p className="text-xs font-black uppercase tracking-wider text-vf-blue">Mua xe</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">Giỏ hàng</h1>
    {message && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{message}</p>}
    {!cart.items.length ? <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="font-bold text-slate-700">Giỏ hàng đang trống.</p><Link href="/xe-moi" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-vf-blue px-5 font-bold text-white">Xem xe mới</Link></div> : <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <section className="space-y-3" aria-label="Sản phẩm trong giỏ hàng">{cart.items.map((item) => {
        const unit = Number(item.motorcycleColor?.price ?? item.motorcycle.price);
        const stock = item.motorcycleColor?.quantity ?? item.motorcycle.quantity;
        return <article key={item.id} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <img src={item.motorcycleColor?.image || item.motorcycle.images[0] || '/default-bike.png'} alt="" className="size-24 shrink-0 rounded-xl bg-slate-50 object-contain p-2 sm:size-32" />
          <div className="min-w-0 flex-1"><Link href={`/chi-tiet/${item.motorcycle.slug}`} className="font-extrabold text-slate-950 hover:text-vf-blue">{item.motorcycle.name}</Link><p className="mt-1 text-sm text-slate-600">{item.motorcycleColor?.color_name || 'Phiên bản tiêu chuẩn'}</p><p className="mt-2 font-bold text-vf-blue">{vnd(unit)}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2"><label className="text-xs font-bold text-slate-500">Số lượng<input aria-label="Số lượng" type="number" min={1} max={stock || undefined} defaultValue={item.quantity} onBlur={(event) => { const n = Number(event.currentTarget.value); if (Number.isInteger(n) && n > 0 && n !== item.quantity) void updateQuantity(item.id, n); }} className="ml-2 h-9 w-16 rounded-lg border border-slate-300 px-2 text-sm text-slate-900" /></label><span className="text-sm font-bold text-slate-700">Thành tiền: {vnd(unit * item.quantity)}</span><button type="button" onClick={() => void remove(item.id)} className="ml-auto min-h-9 rounded-lg px-2 text-sm font-bold text-rose-700 hover:bg-rose-50">Xóa</button></div>
          </div>
        </article>;
      })}</section>
      <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-black">Thông tin nhận xe</h2><div className="mt-4 space-y-3">
          <label className="block text-sm font-bold">Họ và tên<input required maxLength={120} value={checkout.customerName} onChange={(e) => setCheckout({ ...checkout, customerName: e.target.value })} className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3" /></label>
          <label className="block text-sm font-bold">Số điện thoại<input required type="tel" pattern="\+?[0-9\s().-]{8,20}" value={checkout.phone} onChange={(e) => setCheckout({ ...checkout, phone: e.target.value })} className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3" /></label>
          <label className="block text-sm font-bold">Địa chỉ<input required maxLength={300} value={checkout.address} onChange={(e) => setCheckout({ ...checkout, address: e.target.value })} className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3" /></label>
        </div>
        <div className="mt-5 flex justify-between border-t border-slate-100 pt-4 text-sm"><span>Tổng tiền theo giá hiện tại</span><strong>{vnd(total)}</strong></div>
        <p className="mt-2 text-xs leading-5 text-slate-500">Máy chủ sẽ kiểm tra lại giá và tồn kho. Cọc demo là 20% tổng đơn.</p>
        <button disabled={busy} className="mt-4 min-h-12 w-full rounded-xl bg-vf-blue px-4 font-extrabold text-white hover:bg-vf-blue-dark disabled:opacity-60">{busy ? 'Đang tạo đơn…' : 'Đặt hàng'}</button>
      </form>
    </div>}
  </div>;
}
