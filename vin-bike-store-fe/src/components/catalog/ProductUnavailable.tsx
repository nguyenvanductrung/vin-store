"use client";

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, RefreshCw } from '@/components/icons';

export default function ProductUnavailable() {
  const [retrying, setRetrying] = useState(false);
  return <main className="site-container flex min-h-[55vh] items-center justify-center py-16">
    <section className="max-w-lg text-center" aria-labelledby="product-error-title">
      <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-vf-blue">Chưa tải được thông tin xe</p>
      <h1 id="product-error-title" className="mt-3 text-2xl font-extrabold text-slate-950 sm:text-3xl">Kết nối đang gián đoạn</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">Thông tin xe chưa được tải. Hãy thử lại sau ít phút hoặc quay về danh sách xe.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" disabled={retrying} onClick={() => { setRetrying(true); window.location.reload(); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-vf-blue px-4 text-sm font-extrabold text-white hover:bg-vf-blue-dark disabled:opacity-60"><RefreshCw size={16} aria-hidden="true" /> {retrying ? 'Đang tải lại…' : 'Thử tải lại'}</button>
        <Link href="/xe-moi" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-extrabold text-slate-700 hover:border-blue-200 hover:text-vf-blue"><ArrowLeft size={16} aria-hidden="true" /> Danh sách xe</Link>
      </div>
    </section>
  </main>;
}
