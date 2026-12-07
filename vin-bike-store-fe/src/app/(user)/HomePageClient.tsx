"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Bike, CalendarDays, MapPin, Phone, ShieldCheck, Zap } from '@/components/icons';
import MotorcycleCard from '@/components/catalog/MotorcycleCard';
import { apiFetch } from '@/lib/api';
import { articleDescription, articleThumbnail, formatArticleDate, type Article } from '@/lib/articles';
import type { Motorcycle } from '@/lib/catalog-types';
import { useStoreConfig } from '@/providers/StoreConfigProvider';

function FeaturedMotorcycles() {
  const [featured, setFeatured] = useState<Motorcycle[] | null>(null);
  const [requestError, setRequestError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setRequestError(false);
      try {
        const response = await apiFetch('/motorcycles/featured', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Request failed');
        const data = await response.json() as unknown;
        if (!Array.isArray(data)) throw new Error('Invalid response');
        if (!controller.signal.aborted) setFeatured(data as Motorcycle[]);
      } catch {
        if (!controller.signal.aborted) {
          setRequestError(true);
          setFeatured([]);
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [reloadKey]);

  return (
    <section className="site-section bg-white" aria-labelledby="featured-title">
      <div className="site-container">
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-vf-blue">Xe đang được cửa hàng giới thiệu</p>
            <h2 id="featured-title" className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Mẫu xe nổi bật</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">Xem tên xe, ảnh và mức giá theo dữ liệu cửa hàng đang đăng bán.</p>
          </div>
          <Link href="/xe-moi" className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-slate-200 px-5 text-sm font-extrabold text-slate-700 hover:border-blue-200 hover:text-vf-blue sm:self-auto">Tất cả xe <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>

        {featured === null ? (
          <div aria-label="Đang tải xe nổi bật" aria-busy="true" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => <div key={index} className="overflow-hidden rounded-3xl border border-slate-200 bg-white"><div className="aspect-[4/3] animate-pulse bg-slate-100" /><div className="space-y-3 p-6"><div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" /><div className="h-6 w-4/5 animate-pulse rounded bg-slate-100" /><div className="h-10 animate-pulse rounded bg-slate-100" /></div></div>)}
          </div>
        ) : requestError ? (
          <div role="status" className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
            <p>Chưa tải được xe nổi bật. Bạn vẫn có thể xem danh sách xe hoặc thử lại.</p>
            <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={() => setReloadKey((key) => key + 1)} className="min-h-10 rounded-xl bg-vf-blue px-4 font-bold text-white hover:bg-vf-blue-dark">Tải lại</button><Link href="/xe-moi" className="inline-flex min-h-10 items-center px-3 font-bold text-vf-blue">Xem xe mới <ArrowRight size={15} className="ml-1" /></Link></div>
          </div>
        ) : featured.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">Hiện chưa có xe nổi bật được cửa hàng chọn. Xem toàn bộ danh sách để biết xe đang đăng bán.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {featured.slice(0, 6).map((motorcycle, index) => <MotorcycleCard key={motorcycle.id} motorcycle={motorcycle} priority={index < 3} />)}
          </div>
        )}
      </div>
    </section>
  );
}

function CategoryEntrances() {
  const categories = [
    { href: '/xe-moi', eyebrow: 'Mẫu xe mới', title: 'Tìm xe theo nhu cầu', description: 'Xem giá, màu xe và thông số được cửa hàng đăng.', icon: Bike, tone: 'bg-blue-50 text-vf-blue' },
    { href: '/xe-cu', eyebrow: 'Xe đã qua sử dụng', title: 'Xem xe lướt đang có', description: 'Tham khảo số km và tình trạng khi dữ liệu được cung cấp.', icon: ShieldCheck, tone: 'bg-slate-100 text-slate-700' },
    { href: '/dinh-gia', eyebrow: 'Thu cũ đổi mới', title: 'Gửi yêu cầu định giá', description: 'Cung cấp thông tin và ảnh xe để cửa hàng xem xét.', icon: Zap, tone: 'bg-amber-50 text-amber-700' },
  ];

  return <section className="site-section bg-[#f4f7fc]" aria-labelledby="shop-paths-title">
    <div className="site-container">
      <div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-vf-blue">Bắt đầu từ điều bạn cần</p><h2 id="shop-paths-title" className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Tìm đúng chiếc xe, theo cách của bạn</h2></div>
      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {categories.map(({ href, eyebrow, title, description, icon: Icon, tone }) => <Link key={href} href={href} className="group rounded-3xl border border-slate-200 bg-white p-6 transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_35px_rgba(15,35,65,0.08)] sm:p-7">
          <span className={`flex size-12 items-center justify-center rounded-2xl ${tone}`}><Icon size={22} aria-hidden="true" /></span>
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.12em] text-slate-500">{eyebrow}</p>
          <h3 className="mt-2 text-xl font-extrabold text-slate-950">{title}</h3>
          <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{description}</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-vf-blue">Khám phá <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
        </Link>)}
      </div>
    </div>
  </section>;
}

function HomeArticles() {
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await apiFetch('/articles?limit=3', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json() as { data?: Article[] };
        if (!controller.signal.aborted && Array.isArray(data.data)) setArticles(data.data.slice(0, 3));
      } catch {
        // News is secondary content; keep the rest of the home page available.
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  if (!articles.length) return null;

  return <section className="site-section bg-white" aria-labelledby="home-articles-title">
    <div className="site-container">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-vf-blue">Góc hướng dẫn</p><h2 id="home-articles-title" className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Kinh nghiệm đi xe điện</h2></div>
        <Link href="/tin-tuc" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 px-5 text-sm font-extrabold text-slate-700 hover:border-blue-200 hover:text-vf-blue">Tất cả bài viết <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {articles.map((article) => {
          const image = articleThumbnail(article);
          return <Link key={article.id} href={`/tin-tuc/${article.slug}`} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_35px_rgba(15,35,65,0.08)]">
            <div className="aspect-[16/10] overflow-hidden bg-slate-100">{image && <img src={image} alt={article.thumbnailAlt || article.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.025]" />}</div>
            <div className="p-5 sm:p-6"><p className="text-xs font-extrabold uppercase tracking-[0.12em] text-vf-blue">{article.category}</p><h3 className="mt-2 line-clamp-2 min-h-14 text-lg font-extrabold leading-7 text-slate-950 group-hover:text-vf-blue">{article.title}</h3><p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{articleDescription(article, 130)}</p><p className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-slate-500"><CalendarDays size={14} aria-hidden="true" />{formatArticleDate(article.publishedAt)}</p></div>
          </Link>;
        })}
      </div>
    </div>
  </section>;
}

function StoreVisit() {
  const store = useStoreConfig();
  return <section className="relative isolate overflow-hidden bg-[#0b1d36] py-14 text-white sm:py-16" aria-labelledby="visit-title">
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-40 size-[30rem] rounded-full border border-white/10" />
    <div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-20 size-[20rem] rounded-full border border-white/10" />
    <div className="site-container relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
      <div className="max-w-2xl"><p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-blue-200"><MapPin size={15} aria-hidden="true" /> Ghé cửa hàng</p><h2 id="visit-title" className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Xem xe và trao đổi trực tiếp</h2>{(store.address || store.openingHours) && <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">{[store.address, store.openingHours].filter(Boolean).join(' · ')}</p>}</div>
      <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
        {store.mapUrl && <a href={store.mapUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-slate-900 hover:bg-blue-50"><MapPin size={17} aria-hidden="true" /> Xem chỉ đường</a>}
        {store.phone && <a href={store.phoneHref} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 px-5 text-sm font-extrabold text-white hover:bg-white/10"><Phone size={17} aria-hidden="true" /> Gọi {store.phone}</a>}
      </div>
    </div>
  </section>;
}

export default function HomePage() {
  const store = useStoreConfig();
  return (
    <div>
      <section aria-labelledby="home-hero-title" className="relative isolate overflow-hidden bg-[#071b37] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_77%_48%,#285e9c_0%,#153d72_28%,#0a2448_57%,#071b37_84%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(2,12,30,0.38),transparent_58%)]" />
        <div className="relative mx-auto grid max-w-[1480px] px-5 sm:px-6 lg:min-h-[670px] lg:grid-cols-[43%_57%] lg:items-center lg:px-10">
          <div className="relative z-20 pt-14 sm:pt-20 lg:py-24">
            <div className="mb-7 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#b8d2f2] sm:mb-8 sm:text-xs sm:tracking-[0.22em]">
              <span className="h-px w-7 bg-[#75aeff]" />
              {store.name}
            </div>

            <h1 id="home-hero-title" className="max-w-[650px] text-[2.1rem] font-extrabold leading-[1.07] tracking-[-0.065em] min-[375px]:text-[2.35rem] sm:text-[3.8rem] lg:text-[3.5rem] xl:text-[4.25rem]">
              Xe lướt đáng chọn.<br />
              <span className="text-[#9dccff]">Nhịp sống mới.</span>
            </h1>
            <p className="mt-6 max-w-[470px] text-[15px] leading-7 text-[#c4d5e8] sm:text-lg sm:leading-8">
              Khám phá xe điện lướt, xe mới và dịch vụ thu cũ đổi mới tại Xe Điện Phương Anh.
            </p>

            <div className="mt-9 grid w-full max-w-[470px] gap-3">
              <Link href="/xe-cu" className="group inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-vf-blue px-7 text-[15px] font-extrabold text-white shadow-[0_14px_30px_rgba(0,38,107,0.3)] transition hover:-translate-y-0.5 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                Xem xe lướt <ArrowRight aria-hidden="true" size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/xe-moi" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/35 bg-white/5 px-3 py-3 text-center text-[13px] font-extrabold text-white transition hover:-translate-y-0.5 hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-sm">
                  Xem xe mới
                </Link>
                <Link href="/dinh-gia" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/35 bg-white/5 px-3 py-3 text-center text-[13px] font-extrabold text-white transition hover:-translate-y-0.5 hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-sm">
                  Thu cũ, đổi mới
                </Link>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm font-semibold text-[#bed4f0] sm:gap-x-7">
              {store.mapUrl && <a href={store.mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <MapPin aria-hidden="true" size={16} /> Đến cửa hàng
              </a>}
            </div>
          </div>

          <div className="relative z-10 h-[320px] min-w-0 sm:h-[490px] lg:h-[670px]">
            <div aria-hidden="true" className="absolute left-1/2 top-[51%] size-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:size-[480px] lg:size-[570px]" />
            <div aria-hidden="true" className="absolute left-1/2 top-[51%] size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5 sm:size-[680px] lg:size-[790px]" />
            <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[30%] -translate-x-1/2 text-[5rem] font-black tracking-[-0.09em] text-white/[0.055] sm:text-[10rem] lg:top-[29%] lg:text-[12rem] xl:text-[14rem]">KINET</span>
            <Image
              src="/hero/kinet-pearl-white-clean.png"
              alt="Xe máy điện VinFast Kinet màu Trắng Ngọc Trai, nhìn từ góc ba phần tư"
              width={1721}
              height={914}
              sizes="(max-width: 639px) 620px, (max-width: 1023px) 850px, 1150px"
              preload
              className="pointer-events-none absolute left-1/2 top-[48%] w-[155%] max-w-none -translate-x-1/2 -translate-y-1/2 sm:top-[49%] sm:w-[145%] lg:top-[51%] lg:w-[140%]"
            />
            <div className="absolute left-0 top-2 z-10 border-l-2 border-[#81b6ff] bg-[#071b37]/75 py-2 pl-3 pr-2 backdrop-blur-sm sm:left-auto sm:right-3 sm:top-6 sm:pl-4 sm:pr-3 lg:bottom-14 lg:right-24 lg:top-auto">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#a9c8ee] sm:text-[10px] sm:tracking-[0.22em]">Mẫu xe nổi bật</p>
              <p className="mt-1 text-xs font-bold text-white sm:text-base">VinFast Kinet <span className="font-normal text-[#b8cee8]">/ Trắng Ngọc Trai</span></p>
            </div>
          </div>
        </div>
      </section>

      <FeaturedMotorcycles />
      <CategoryEntrances />

      <section className="bg-white py-14 sm:py-16" aria-label="Thông tin cửa hàng">
        <div className="site-container grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6"><span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-vf-blue"><ShieldCheck size={21} aria-hidden="true" /></span><h2 className="mt-4 text-lg font-extrabold text-slate-950">Tra cứu bảo hành</h2><p className="mt-2 text-sm leading-6 text-slate-600">Thời hạn và điều kiện tùy theo mẫu xe. Cửa hàng hỗ trợ khách tra cứu thông tin chính hãng của VinFast.</p></div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6"><span className="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Zap size={21} aria-hidden="true" /></span><h2 className="mt-4 text-lg font-extrabold text-slate-950">Trao đổi thu cũ</h2><p className="mt-2 text-sm leading-6 text-slate-600">Gửi thông tin xe VinFast cũ có giấy tờ để cửa hàng xem xét và trao đổi trực tiếp.</p></div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6"><span className="flex size-11 items-center justify-center rounded-xl bg-slate-200 text-slate-700"><Bike size={21} aria-hidden="true" /></span><h2 className="mt-4 text-lg font-extrabold text-slate-950">Xem xe tại cửa hàng</h2><p className="mt-2 text-sm leading-6 text-slate-600">Gọi trước để xác nhận mẫu xe, màu sắc và tình trạng đang đăng bán.</p></div>
        </div>
      </section>

      <HomeArticles />
      <StoreVisit />
    </div>
  );
}
