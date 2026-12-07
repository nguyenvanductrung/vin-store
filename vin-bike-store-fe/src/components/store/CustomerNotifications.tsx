"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { customerFetch, getCustomerToken } from '@/lib/api';
type Notice = { id: number; title: string; message: string; status: string; emailStatus?: string | null; createdAt: string };
export default function CustomerNotifications() {
  const router = useRouter(); const [items, setItems] = useState<Notice[]>([]);
  useEffect(() => { if (!getCustomerToken()) { router.replace('/tai-khoan/dang-nhap?next=%2Fthong-bao'); return; } void customerFetch('/notifications').then((response) => response.ok ? response.json() : []).then((data) => setItems(data as Notice[])); }, [router]);
  return <div className="mx-auto max-w-3xl"><p className="text-xs font-black uppercase tracking-wider text-vf-blue">Tài khoản khách hàng</p><h1 className="mt-2 text-3xl font-black">Thông báo</h1><div className="mt-5 space-y-3">{items.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-extrabold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{item.message}</p><p className="mt-3 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString('vi-VN')} · Email demo: {item.emailStatus || 'chưa gửi'}</p></article>)}</div>{!items.length && <p className="mt-6 rounded-xl bg-white p-5 text-slate-600">Chưa có thông báo.</p>}</div>;
}
