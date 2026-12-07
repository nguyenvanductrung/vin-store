import Link from 'next/link';
import { ArrowLeft, Search } from '@/components/icons';

export default function NotFound() {
  return <main className="site-container flex min-h-[55vh] items-center justify-center py-16">
    <section className="max-w-lg text-center" aria-labelledby="not-found-title">
      <p className="text-6xl font-black tracking-tight text-vf-blue sm:text-7xl">404</p>
      <h1 id="not-found-title" className="mt-4 text-2xl font-extrabold text-slate-950 sm:text-3xl">Trang này không còn ở đây</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">Liên kết có thể đã thay đổi hoặc xe không còn được đăng bán. Bạn có thể xem lại danh sách xe.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/xe-moi" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-vf-blue px-4 text-sm font-extrabold text-white hover:bg-vf-blue-dark"><Search size={16} aria-hidden="true" /> Xem xe mới</Link>
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-extrabold text-slate-700 hover:border-blue-200 hover:text-vf-blue"><ArrowLeft size={16} aria-hidden="true" /> Về trang chủ</Link>
      </div>
    </section>
  </main>;
}
