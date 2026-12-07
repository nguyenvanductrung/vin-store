"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, PackageSearch, RotateCcw, Search } from '@/components/icons';
import { apiFetch } from '@/lib/api';
import type { Accessory } from '@/lib/catalog-types';
import { useStoreConfig } from '@/providers/StoreConfigProvider';
import { Select } from '@/components/ui/select';

type AccessoryFilters = { q: string; category: string; sort: 'name' | 'price-low' | 'price-high'; page: number };
const accessorySortOptions: Array<{ value: AccessoryFilters['sort']; label: string }> = [
  { value: 'name', label: 'Tên A–Z' },
  { value: 'price-low', label: 'Giá thấp đến cao' },
  { value: 'price-high', label: 'Giá cao đến thấp' },
];
const pageSize = 12;
const money = new Intl.NumberFormat('vi-VN');

function readFilters(search: string): AccessoryFilters {
  const params = new URLSearchParams(search);
  const sort = params.get('sap-xep');
  const page = Number(params.get('trang'));
  return {
    q: params.get('q')?.slice(0, 80) ?? '',
    category: params.get('danh-muc') ?? '',
    sort: sort === 'price-low' || sort === 'price-high' ? sort : 'name',
    page: Number.isInteger(page) && page > 0 ? Math.min(page, 500) : 1,
  };
}

function writeFilters(filters: AccessoryFilters, mode: 'push' | 'replace') {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.category) params.set('danh-muc', filters.category);
  if (filters.sort !== 'name') params.set('sap-xep', filters.sort);
  if (filters.page > 1) params.set('trang', String(filters.page));
  const href = `${window.location.pathname}${params.size ? `?${params.toString()}` : ''}${window.location.hash}`;
  if (mode === 'push') window.history.pushState(null, '', href);
  else window.history.replaceState(null, '', href);
}

export default function AccessoryCatalog() {
  const store = useStoreConfig();
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState<AccessoryFilters>({ q: '', category: '', sort: 'name', page: 1 });
  const [draftSearch, setDraftSearch] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const response = await apiFetch('/accessories', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Request failed');
        const data = await response.json() as unknown;
        if (!Array.isArray(data)) throw new Error('Invalid response');
        if (!controller.signal.aborted) setAccessories((data as Accessory[]).filter((item) => item.is_active !== false));
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
          setAccessories([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = readFilters(window.location.search);
      setFilters(next);
      setDraftSearch(next.q);
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  useEffect(() => {
    if (filters.q === draftSearch) return;
    const timeout = window.setTimeout(() => {
      const next = { ...filters, q: draftSearch.trim(), page: 1 };
      setFilters(next);
      writeFilters(next, 'replace');
    }, 240);
    return () => window.clearTimeout(timeout);
  }, [draftSearch, filters]);

  const categories = useMemo(() => Array.from(new Set(accessories.map((item) => item.category?.trim()).filter((value): value is string => Boolean(value)))).sort((a, b) => a.localeCompare(b, 'vi')), [accessories]);
  const filtered = useMemo(() => {
    const query = filters.q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLocaleLowerCase('vi');
    return accessories.filter((item) => {
      const text = `${item.name} ${item.category} ${item.description || ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLocaleLowerCase('vi');
      return (!query || text.includes(query)) && (!filters.category || item.category === filters.category);
    }).sort((a, b) => {
      if (filters.sort === 'price-low') return Number(a.price) - Number(b.price);
      if (filters.sort === 'price-high') return Number(b.price) - Number(a.price);
      return a.name.localeCompare(b.name, 'vi');
    });
  }, [accessories, filters]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(filters.page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasFilters = Boolean(filters.q || filters.category);
  const commit = (patch: Partial<AccessoryFilters>, mode: 'push' | 'replace' = 'push') => {
    const next = { ...filters, ...patch };
    setFilters(next);
    writeFilters(next, mode);
  };
  const clear = () => { setDraftSearch(''); commit({ q: '', category: '', sort: 'name', page: 1 }); };

  return <div className="min-h-screen bg-[#f7f9fc] pb-16">
    <section className="border-b border-blue-100 bg-[#edf4ff]">
      <div className="site-container py-9 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs font-bold text-slate-500"><Link href="/" className="hover:text-vf-blue">Trang chủ</Link><span aria-hidden="true" className="mx-2 text-slate-300">/</span><span className="text-slate-700">Phụ kiện</span></nav>
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-vf-blue">Phụ kiện xe điện</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">Phụ kiện xe điện</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">Xem danh mục phụ kiện đang được cửa hàng đăng bán. Giá và tình trạng có thể trao đổi trực tiếp với Xe Điện Phương Anh.</p>
      </div>
    </section>

    <div className="site-container pt-7 sm:pt-10">
      <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[1fr_220px] sm:p-4">
        <label className="relative flex min-h-12 items-center" htmlFor="accessory-search">
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 text-slate-400" />
          <input id="accessory-search" type="search" value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} placeholder="Tìm theo tên hoặc danh mục" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-semibold text-slate-800 outline-none focus:border-vf-blue focus:bg-white focus:ring-2 focus:ring-blue-100" />
        </label>
        <Select id="accessory-sort" size="lg" prefix="Sắp xếp" aria-label="Sắp xếp" value={filters.sort} onChange={(sort) => commit({ sort, page: 1 })} options={accessorySortOptions} />
      </div>

      {categories.length > 0 && <nav aria-label="Lọc theo danh mục phụ kiện" className="mb-5 flex gap-2 overflow-x-auto pb-2">
        <button type="button" aria-pressed={!filters.category} onClick={() => commit({ category: '', page: 1 })} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-extrabold ${!filters.category ? 'bg-vf-blue text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-vf-blue'}`}>Tất cả</button>
        {categories.map((category) => <button key={category} type="button" aria-pressed={filters.category === category} onClick={() => commit({ category: filters.category === category ? '' : category, page: 1 })} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-extrabold ${filters.category === category ? 'bg-vf-blue text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-vf-blue'}`}>{category}</button>)}
      </nav>}

      <p className="mb-4 text-sm font-bold text-slate-600" aria-live="polite">{loading ? 'Đang tải phụ kiện…' : `${filtered.length} sản phẩm`}</p>

      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Đang tải phụ kiện">{Array.from({ length: 4 }, (_, index) => <div key={index} className="overflow-hidden rounded-3xl border border-slate-200 bg-white"><div className="aspect-[4/3] animate-pulse bg-slate-100" /><div className="space-y-3 p-5"><div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" /><div className="h-6 w-1/2 animate-pulse rounded bg-slate-100" /></div></div>)}</div>
        : error ? <div role="alert" className="rounded-3xl border border-rose-200 bg-white p-8 text-center"><h2 className="text-xl font-extrabold text-slate-900">Chưa tải được phụ kiện</h2><p className="mt-2 text-sm text-slate-600">Kết nối đang gián đoạn. Hãy thử lại.</p><button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-5 min-h-11 rounded-xl bg-vf-blue px-5 text-sm font-extrabold text-white hover:bg-vf-blue-dark">Tải lại</button></div>
          : filtered.length === 0 ? <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm sm:px-12">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-500"><PackageSearch size={25} aria-hidden="true" /></span>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">{accessories.length ? 'Chưa tìm thấy phụ kiện phù hợp' : 'Cửa hàng chưa đăng phụ kiện'}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{accessories.length ? 'Thử từ khóa hoặc danh mục khác.' : 'Danh mục sẽ hiển thị tại đây khi cửa hàng có sản phẩm.'}</p>
            {hasFilters && <button type="button" onClick={clear} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-extrabold text-slate-700 hover:border-blue-200 hover:text-vf-blue"><RotateCcw size={15} /> Xóa bộ lọc</button>}
          </div>
            : <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visible.map((item) => {
                  const price = Number(item.price);
                  const hasPrice = Number.isFinite(price) && price > 0;
                  const image = item.images?.[0];
                  return <article key={item.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="relative aspect-[4/3] bg-[#f3f6fa]">{image ? <img src={image} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-contain p-6" /> : <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-400">Ảnh đang cập nhật</div>}
                      {item.category && <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm">{item.category}</span>}
                      <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${Number(item.quantity) > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{Number(item.quantity) > 0 ? 'Còn hàng' : 'Hết hàng'}</span>
                    </div>
                    <div className="p-5">
                      <h2 className="line-clamp-2 min-h-14 text-lg font-extrabold leading-7 text-slate-950">{item.name}</h2>
                      {item.description && <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-600">{item.description}</p>}
                      <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                        <div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Giá cửa hàng</p><p className="mt-1 text-xl font-extrabold text-slate-950">{hasPrice ? `${money.format(price)} ₫` : 'Liên hệ'}</p></div>
                        {(store.zaloUrl || store.phone) && <a href={store.zaloUrl || store.phoneHref} target={store.zaloUrl ? '_blank' : undefined} rel={store.zaloUrl ? 'noreferrer' : undefined} aria-label={`Hỏi cửa hàng về ${item.name}`} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-blue-50 px-3 text-xs font-extrabold text-vf-blue hover:bg-vf-blue hover:text-white">Hỏi cửa hàng <ArrowRight size={14} /></a>}
                      </div>
                    </div>
                  </article>;
                })}
              </div>
              {pageCount > 1 && <nav aria-label="Phân trang phụ kiện" className="mt-9 flex justify-center gap-2">{Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => <button key={page} type="button" aria-current={page === currentPage ? 'page' : undefined} onClick={() => commit({ page })} className={`size-11 rounded-xl text-sm font-extrabold ${page === currentPage ? 'bg-vf-blue text-white' : 'border border-slate-200 bg-white text-slate-700 hover:text-vf-blue'}`}>{page}</button>)}</nav>}
            </>}
    </div>
  </div>;
}
