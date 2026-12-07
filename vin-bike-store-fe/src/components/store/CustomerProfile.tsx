"use client";

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { customerFetch, getCustomerToken } from '@/lib/api';

type Profile = { name: string; email: string; phone: string | null; address: string | null; role: string };
export default function CustomerProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!getCustomerToken()) { router.replace('/tai-khoan/dang-nhap'); return; }
    void customerFetch('/auth/profile').then(async (response) => {
      if (!response.ok) { localStorage.removeItem('customer_token'); router.replace('/tai-khoan/dang-nhap'); return; }
      const data = await response.json() as Profile;
      setProfile(data); setForm({ name: data.name, phone: data.phone ?? '', address: data.address ?? '' });
    }).catch(() => setMessage('Chưa tải được hồ sơ.'));
  }, [router]);
  const save = async (event: FormEvent) => {
    event.preventDefault(); setMessage('');
    const response = await customerFetch('/auth/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await response.json().catch(() => ({})) as Profile & { message?: string };
    if (!response.ok) { setMessage(data.message || 'Chưa lưu được thay đổi.'); return; }
    setProfile(data); setMessage('Đã cập nhật hồ sơ.');
  };
  const logout = async () => { await customerFetch('/auth/logout', { method: 'POST' }).catch(() => undefined); localStorage.removeItem('customer_token'); router.push('/tai-khoan/dang-nhap'); };
  if (!profile) return <p className="p-8 text-center text-slate-500">Đang tải hồ sơ…</p>;
  return <section className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1fr_260px]">
    <form onSubmit={save} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <p className="text-xs font-black uppercase tracking-wider text-vf-blue">Tài khoản khách hàng</p><h1 className="mt-2 text-3xl font-black">Hồ sơ của tôi</h1>
      <p className="mt-2 text-sm text-slate-600">{profile.email}</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-blue-50 p-3 text-sm font-semibold text-blue-800">{message}</p>}
      <div className="mt-6 space-y-4">
        <label className="block text-sm font-bold">Họ và tên<input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3" /></label>
        <label className="block text-sm font-bold">Số điện thoại<input type="tel" pattern="\+?[0-9\s().-]{8,20}" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3" /></label>
        <label className="block text-sm font-bold">Địa chỉ giao hàng<textarea rows={3} maxLength={300} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-300 p-3" /></label>
      </div>
      <button className="mt-5 min-h-11 rounded-xl bg-vf-blue px-5 font-bold text-white">Lưu hồ sơ</button>
    </form>
    <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5">
      <h2 className="font-extrabold">Hoạt động</h2>
      <div className="mt-4 grid gap-2"><Link className="rounded-xl bg-slate-50 p-3 text-sm font-bold hover:bg-blue-50" href="/don-hang">Đơn hàng của tôi</Link><Link className="rounded-xl bg-slate-50 p-3 text-sm font-bold hover:bg-blue-50" href="/gio-hang">Giỏ hàng</Link><Link className="rounded-xl bg-slate-50 p-3 text-sm font-bold hover:bg-blue-50" href="/thong-bao">Thông báo</Link></div>
      <button type="button" onClick={() => void logout()} className="mt-5 min-h-10 w-full rounded-xl border border-slate-200 font-bold text-slate-600">Đăng xuất</button>
    </aside>
  </section>;
}
