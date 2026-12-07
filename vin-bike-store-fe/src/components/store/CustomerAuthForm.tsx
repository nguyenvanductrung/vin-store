"use client";

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export function CustomerLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await apiFetch('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const body = await response.json() as { access_token?: string; user?: { role?: string }; message?: string };
      if (!response.ok || !body.access_token) throw new Error(body.message || 'Email hoặc mật khẩu chưa đúng.');
      if (body.user?.role !== 'CUSTOMER') {
        localStorage.setItem('admin_token', body.access_token);
        router.push('/admin/dashboard');
        return;
      }
      localStorage.setItem('customer_token', body.access_token);
      const requested = new URLSearchParams(window.location.search).get('next') || '/tai-khoan';
      router.push(requested.startsWith('/') && !requested.startsWith('//') ? requested : '/tai-khoan');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể đăng nhập lúc này.'); }
    finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="space-y-4">
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
    <label className="block text-sm font-bold text-slate-700">Email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100" /></label>
    <label className="block text-sm font-bold text-slate-700">Mật khẩu<input type="password" autoComplete="current-password" required maxLength={100} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100" /></label>
    <button disabled={busy} className="min-h-12 w-full rounded-xl bg-vf-blue px-4 font-extrabold text-white hover:bg-vf-blue-dark disabled:opacity-60">{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
    <p className="text-center text-sm text-slate-600">Chưa có tài khoản? <Link href="/tai-khoan/dang-ky" className="font-extrabold text-vf-blue">Đăng ký</Link></p>
  </form>;
}

export function CustomerRegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await apiFetch('/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const body = await response.json() as { access_token?: string; message?: string };
      if (!response.ok || !body.access_token) throw new Error(body.message || 'Chưa thể tạo tài khoản.');
      localStorage.setItem('customer_token', body.access_token);
      router.push('/tai-khoan');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể đăng ký lúc này.'); }
    finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="space-y-4">
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
    <label className="block text-sm font-bold text-slate-700">Họ và tên<input required maxLength={120} autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100" /></label>
    <label className="block text-sm font-bold text-slate-700">Email<input type="email" required maxLength={254} autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100" /></label>
    <label className="block text-sm font-bold text-slate-700">Số điện thoại<input type="tel" autoComplete="tel" pattern="\+?[0-9\s().-]{8,20}" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100" /></label>
    <label className="block text-sm font-bold text-slate-700">Mật khẩu (ít nhất 8 ký tự)<input type="password" minLength={8} maxLength={100} autoComplete="new-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100" /></label>
    <button disabled={busy} className="min-h-12 w-full rounded-xl bg-vf-blue px-4 font-extrabold text-white hover:bg-vf-blue-dark disabled:opacity-60">{busy ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}</button>
    <p className="text-center text-sm text-slate-600">Đã có tài khoản? <Link href="/tai-khoan/dang-nhap" className="font-extrabold text-vf-blue">Đăng nhập</Link></p>
  </form>;
}
