"use client";

import Link from 'next/link';
import { RefreshCw } from '@/components/icons';
import { useState } from 'react';

export default function ArticleUnavailable() {
  const [retrying, setRetrying] = useState(false);
  return <main className="site-container flex min-h-[55vh] items-center justify-center py-16">
    <section className="max-w-lg text-center" aria-labelledby="article-error-title">
      <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-vf-blue">Tin tức Xe Điện Phương Anh</p>
      <h1 id="article-error-title" className="mt-3 text-2xl font-extrabold text-slate-950 sm:text-3xl">Chưa tải được bài viết</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">Kết nối đang gián đoạn. Bạn có thể thử lại hoặc xem danh sách bài viết.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" disabled={retrying} onClick={() => { setRetrying(true); window.location.reload(); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-vf-blue px-4 text-sm font-extrabold text-white hover:bg-vf-blue-dark disabled:opacity-60"><RefreshCw size={16} aria-hidden="true" /> {retrying ? 'Đang tải lại…' : 'Thử tải lại'}</button>
        <Link href="/tin-tuc" className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-extrabold text-slate-700 hover:border-blue-200 hover:text-vf-blue">Xem danh sách bài viết</Link>
      </div>
    </section>
  </main>;
}
