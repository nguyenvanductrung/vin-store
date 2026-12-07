"use client";

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { customerFetch, getCustomerToken } from '@/lib/api';

type Order = { id: number; code: string; status: string; totalAmount: string; depositAmount: string; createdAt: string; items: { sku: string; motorcycleName: string; colorName: string; batteryOption: string | null; image: string | null; unitPrice: string; quantity: number; lineTotal: string }[]; statusHistory: { toStatus: string; note: string | null; createdAt: string }[]; payments: { code: string; amount: string; status: string; createdAt: string }[] };
const names: Record<string, string> = { PENDING_CONFIRMATION: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPING: 'Đang giao', COMPLETED: 'Hoàn tất', CANCELLED: 'Đã hủy', SUCCEEDED: 'Thành công', FAILED: 'Thất bại', EXPIRED: 'Hết hạn', PENDING: 'Đang chờ' };
const vnd = (value: number | string) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value));
export default function StoreOrderDetail({ id }: { id: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [outcome, setOutcome] = useState<'SUCCESS' | 'FAILED' | 'EXPIRED'>('SUCCESS');
  const [busy, setBusy] = useState(false);
  const [paymentKey, setPaymentKey] = useState('');
  const load = useCallback(async () => {
    const response = await customerFetch(`/orders/${id}`);
    if (response.status === 401) { router.replace(`/tai-khoan/dang-nhap?next=${encodeURIComponent(`/don-hang/${id}`)}`); return; }
    if (!response.ok) { setError(response.status === 404 ? 'Không tìm thấy đơn hàng.' : 'Chưa tải được đơn hàng.'); return; }
    setOrder(await response.json() as Order); setError('');
  }, [id, router]);
  // This effect starts a network request; state updates happen after its response.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (!getCustomerToken()) router.replace(`/tai-khoan/dang-nhap?next=${encodeURIComponent(`/don-hang/${id}`)}`); else void load(); }, [id, load, router]);
  const cancel = async () => { setBusy(true); setError(''); const response = await customerFetch(`/orders/${id}/cancel`, { method: 'POST' }); const body = await response.json().catch(() => ({})) as { message?: string }; if (!response.ok) setError(body.message || 'Không hủy được đơn.'); else await load(); setBusy(false); };
  const simulate = async () => {
    setBusy(true); setError('');
    try {
      const key = paymentKey || window.crypto.randomUUID(); setPaymentKey(key);
      const paymentResponse = await customerFetch(`/orders/${id}/payments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idempotencyKey: key }) });
      const payment = await paymentResponse.json() as { code?: string; amount?: number; message?: string };
      if (!paymentResponse.ok || !payment.code) throw new Error(payment.message || 'Không tạo được giao dịch demo.');
      const callback = await customerFetch(`/payments/${encodeURIComponent(payment.code)}/simulate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ outcome }) });
      const result = await callback.json() as { message?: string };
      if (!callback.ok) throw new Error(result.message || 'Không xử lý được kết quả demo.');
      setPaymentKey('');
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Giao dịch demo chưa hoàn tất.'); }
    finally { setBusy(false); }
  };
  if (error && !order) return <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">{error}</p>;
  if (!order) return <p className="p-8 text-center text-slate-500">Đang tải đơn hàng…</p>;
  return <div className="mx-auto max-w-4xl"><Link href="/don-hang" className="text-sm font-bold text-vf-blue">← Đơn hàng của tôi</Link><p className="mt-5 text-xs font-black uppercase tracking-wider text-vf-blue">Xác nhận đơn</p><h1 className="mt-2 text-3xl font-black">{order.code}</h1><p className="mt-2 text-slate-600">Trạng thái: <strong>{names[order.status] || order.status}</strong></p>
    {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-extrabold">Sản phẩm</h2>{order.items.map((item, index) => <div key={`${item.sku}-${index}`} className="flex justify-between gap-3 border-b border-slate-100 py-3 text-sm"><div><p className="font-bold">{item.motorcycleName} · {item.colorName}</p><p className="text-slate-500">{item.batteryOption || 'Phiên bản xe'} · {item.quantity} chiếc × {vnd(item.unitPrice)}</p></div><strong className="shrink-0">{vnd(item.lineTotal)}</strong></div>)}<div className="mt-4 flex justify-between"><span>Tổng đơn</span><strong>{vnd(order.totalAmount)}</strong></div><div className="mt-2 flex justify-between text-sm text-slate-600"><span>Đặt cọc demo (20%)</span><strong>{vnd(order.depositAmount)}</strong></div></section>
    <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-extrabold">Lịch sử xử lý</h2>{order.statusHistory.map((history, index) => <p key={index} className="mt-2 text-sm text-slate-600">{new Date(history.createdAt).toLocaleString('vi-VN')} · {names[history.toStatus] || history.toStatus}{history.note ? ` — ${history.note}` : ''}</p>)}</section>
    {order.payments.length > 0 && <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-extrabold">Giao dịch demo</h2>{order.payments.map((payment) => <p key={payment.code} className="mt-2 text-sm">{payment.code} · {vnd(payment.amount)} · {names[payment.status] || payment.status}</p>)}</section>}
    {order.status === 'PENDING_CONFIRMATION' ? <section className="mt-4 rounded-2xl bg-blue-50 p-5"><h2 className="font-extrabold">Đặt cọc mô phỏng</h2><p className="mt-1 text-sm leading-6 text-slate-600">Chọn kết quả để thử callback local. Không có giao dịch ngân hàng thật.</p><div className="mt-3 flex flex-wrap gap-3"><select value={outcome} onChange={(event) => setOutcome(event.target.value as typeof outcome)} className="h-11 rounded-xl border border-slate-300 bg-white px-3"><option value="SUCCESS">Thành công</option><option value="FAILED">Thất bại</option><option value="EXPIRED">Hết hạn</option></select><button disabled={busy} onClick={() => void simulate()} className="min-h-11 rounded-xl bg-vf-blue px-4 font-bold text-white disabled:opacity-60">{busy ? 'Đang xử lý…' : 'Thử thanh toán demo'}</button><button disabled={busy} onClick={() => void cancel()} className="min-h-11 rounded-xl border border-rose-200 bg-white px-4 font-bold text-rose-700">Hủy đơn</button></div></section> : order.status === 'CONFIRMED' ? <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Đơn đã được xác nhận. Vui lòng liên hệ cửa hàng nếu muốn hủy.</p> : null}
  </div>;
}
