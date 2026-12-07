"use client";

import { FormEvent, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

type Bike = { id: number; name: string };
export default function AppointmentRequestForm() {
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [form, setForm] = useState({ name: '', phone: '', motorcycleId: '', type: 'CONSULTATION', scheduledAt: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [minDate, setMinDate] = useState('');
  useEffect(() => { void apiFetch('/motorcycles?type=new').then((response) => response.ok ? response.json() : []).then((data: Bike[]) => setBikes(Array.isArray(data) ? data : [])).catch(() => setBikes([])); }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const response = await apiFetch('/appointments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, motorcycleId: Number(form.motorcycleId), scheduledAt: new Date(form.scheduledAt).toISOString() }) });
      const body = await response.json() as { id?: number; message?: string };
      if (!response.ok) throw new Error(body.message || 'Chưa gửi được yêu cầu.');
      setMessage(`Đã tiếp nhận yêu cầu #${body.id}. Nhân viên cửa hàng sẽ liên hệ xác nhận.`);
      setForm({ ...form, name: '', phone: '', scheduledAt: '' });
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể kết nối với cửa hàng.'); }
    finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
    <div><p className="text-xs font-black uppercase tracking-wider text-vf-blue">Chăm sóc khách hàng</p><h1 className="mt-2 text-3xl font-black">Đặt lịch tư vấn hoặc lái thử</h1><p className="mt-3 text-sm leading-6 text-slate-600">Yêu cầu được lưu vào hệ thống demo. Nhân viên sẽ liên hệ để xác nhận thời gian.</p></div>
    {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
    {message && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{message}</p>}
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-bold">Họ và tên<input required maxLength={120} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3" /></label>
      <label className="text-sm font-bold">Số điện thoại<input required type="tel" pattern="\+?[0-9\s().-]{8,20}" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3" /></label>
      <label className="text-sm font-bold">Nhu cầu<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-3"><option value="CONSULTATION">Tư vấn</option><option value="TEST_RIDE">Lái thử</option></select></label>
      <label className="text-sm font-bold">Dòng xe quan tâm<select required value={form.motorcycleId} onChange={(e) => setForm({ ...form, motorcycleId: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-3"><option value="">Chọn dòng xe</option>{bikes.map((bike) => <option key={bike.id} value={bike.id}>{bike.name}</option>)}</select></label>
      <label className="text-sm font-bold sm:col-span-2">Thời gian mong muốn<input required type="datetime-local" min={minDate} onFocus={() => { const localMin = new Date(Date.now() + 60_000); localMin.setMinutes(localMin.getMinutes() - localMin.getTimezoneOffset()); setMinDate(localMin.toISOString().slice(0, 16)); }} value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3" /></label>
    </div>
    <button disabled={busy || !bikes.length} className="mt-5 min-h-12 rounded-xl bg-vf-blue px-6 font-extrabold text-white hover:bg-vf-blue-dark disabled:opacity-60">{busy ? 'Đang gửi…' : 'Gửi yêu cầu'}</button>
  </form>;
}
