"use client";

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Filter, LoaderCircle, RotateCcw, Search, SearchX, SlidersHorizontal, X } from '@/components/icons';
import MotorcycleCard from '@/components/catalog/MotorcycleCard';
import { Select } from '@/components/ui/select';
import { apiFetch } from '@/lib/api';
import type { Motorcycle } from '@/lib/catalog-types';
import { formatSegmentLabel } from '@/lib/catalog-labels';
import { getMotorcycleDisplayPricing } from '@/lib/motorcycle-pricing';
import { getMotorcycleColorOptions } from '@/lib/motorcycle-colors';

type PriceRange = '' | 'under-30' | '30-50' | 'over-50';
type SortOrder = 'featured' | 'price-low' | 'price-high' | 'name';
type CatalogFilters = {
  q: string;
  price: PriceRange;
  segment: string;
  battery: string;
  license: '' | 'true' | 'false';
  sort: SortOrder;
  page: number;
};

const pageSize = 9;
const initialFilters: CatalogFilters = { q: '', price: '', segment: '', battery: '', license: '', sort: 'featured', page: 1 };
const priceRanges: Array<{ value: PriceRange; label: string }> = [
  { value: '', label: 'Mọi mức giá' },
  { value: 'under-30', label: 'Dưới 30 triệu' },
  { value: '30-50', label: '30–50 triệu' },
  { value: 'over-50', label: 'Trên 50 triệu' },
];
const sortOrders: Array<{ value: SortOrder; label: string }> = [
  { value: 'featured', label: 'Nổi bật trước' },
  { value: 'price-low', label: 'Giá thấp đến cao' },
  { value: 'price-high', label: 'Giá cao đến thấp' },
  { value: 'name', label: 'Tên xe A–Z' },
];
const licenseOptions: Array<{ value: CatalogFilters['license']; label: string }> = [
  { value: '', label: 'Không giới hạn' },
  { value: 'true', label: 'Cần bằng lái' },
  { value: 'false', label: 'Không cần bằng lái' },
];

function foldText(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLocaleLowerCase('vi');
}

function readFilters(search: string): CatalogFilters {
  const params = new URLSearchParams(search);
  const price = params.get('gia') as PriceRange | null;
  const sort = params.get('sap-xep') as SortOrder | null;
  const license = params.get('bang-lai');
  const page = Number(params.get('trang'));
  return {
    q: params.get('q')?.slice(0, 80) ?? '',
    price: priceRanges.some((range) => range.value === price) ? price ?? '' : '',
    segment: formatSegmentLabel(params.get('phan-khuc')),
    battery: params.get('pin') ?? '',
    license: license === 'true' || license === 'false' ? license : '',
    sort: sortOrders.some((order) => order.value === sort) ? sort ?? 'featured' : 'featured',
    page: Number.isInteger(page) && page > 0 ? Math.min(page, 500) : 1,
  };
}

function writeFilters(filters: CatalogFilters, mode: 'push' | 'replace') {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.price) params.set('gia', filters.price);
  if (filters.segment) params.set('phan-khuc', filters.segment);
  if (filters.battery) params.set('pin', filters.battery);
  if (filters.license) params.set('bang-lai', filters.license);
  if (filters.sort !== 'featured') params.set('sap-xep', filters.sort);
  if (filters.page > 1) params.set('trang', String(filters.page));
  const suffix = params.size ? `?${params.toString()}` : '';
  const nextUrl = `${window.location.pathname}${suffix}${window.location.hash}`;
  if (mode === 'push') window.history.pushState(null, '', nextUrl);
  else window.history.replaceState(null, '', nextUrl);
}

function buildReturnPath(filters: CatalogFilters, route: string) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.price) params.set('gia', filters.price);
  if (filters.segment) params.set('phan-khuc', filters.segment);
  if (filters.battery) params.set('pin', filters.battery);
  if (filters.license) params.set('bang-lai', filters.license);
  if (filters.sort !== 'featured') params.set('sap-xep', filters.sort);
  if (filters.page > 1) params.set('trang', String(filters.page));
  return `${route}${params.size ? `?${params.toString()}` : ''}`;
}

function SkeletonGrid() {
  return <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Đang tải danh sách xe" aria-busy="true">
    {Array.from({ length: 6 }, (_, index) => <div key={index} className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-slate-100" />
      <div className="space-y-3 p-5 sm:p-6"><div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" /><div className="h-6 w-4/5 animate-pulse rounded bg-slate-100" /><div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" /><div className="mt-7 h-10 animate-pulse rounded bg-slate-100" /></div>
    </div>)}
  </div>;
}

export default function MotorcycleCatalog({ type }: { type: 'new' | 'old' }) {
  const isUsed = type === 'old';
  const title = isUsed ? 'Xe điện đã qua sử dụng' : 'Xe máy điện mới';
  const description = isUsed
    ? 'Xem xe đang được cửa hàng đăng bán, gồm số km và thông tin tình trạng khi có dữ liệu.'
    : 'Khám phá các mẫu xe máy điện VinFast mới, màu sắc và mức giá cửa hàng đang đăng bán.';
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestError, setRequestError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState(initialFilters);
  const [draftSearch, setDraftSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setRequestError('');
      try {
        const response = await apiFetch(`/motorcycles?type=${type}`, { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Không thể tải danh sách xe lúc này.');
        const data = await response.json() as unknown;
        if (!Array.isArray(data)) throw new Error('Dữ liệu danh sách xe chưa đúng định dạng.');
        if (!controller.signal.aborted) setMotorcycles(data as Motorcycle[]);
      } catch (error) {
        if (controller.signal.aborted) return;
        setRequestError(error instanceof Error ? error.message : 'Kết nối đang gián đoạn. Vui lòng thử lại.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [type, reloadKey]);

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
      const next = { ...filters, q: draftSearch.slice(0, 80).trim(), page: 1 };
      setFilters(next);
      writeFilters(next, 'replace');
    }, 260);
    return () => window.clearTimeout(timeout);
  }, [draftSearch, filters]);

  useEffect(() => {
    if (!filtersOpen) return;
    const previousOverflow = document.body.style.overflow;
    const returnFocusTarget = filterButtonRef.current;
    document.body.style.overflow = 'hidden';
    filterDialogRef.current?.querySelector<HTMLElement>('select, input, button')?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFiltersOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !filterDialogRef.current) return;
      const items = Array.from(filterDialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), select, input'));
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      returnFocusTarget?.focus();
    };
  }, [filtersOpen]);

  const segments = useMemo(() => Array.from(new Set(motorcycles.map((item) => formatSegmentLabel(item.base_motorcycle?.segment)).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'vi')), [motorcycles]);
  const batteryTypes = useMemo(() => Array.from(new Set(motorcycles.map((item) => item.base_motorcycle?.battery_type).filter((value): value is string => Boolean(value)))).sort((a, b) => a.localeCompare(b, 'vi')), [motorcycles]);

  const filteredMotorcycles = useMemo(() => {
    const query = foldText(filters.q.trim());
    const filtered = motorcycles.filter((item) => {
      const pricing = getMotorcycleDisplayPricing(item);
      const searchText = foldText([
        item.name,
        item.color,
        ...getMotorcycleColorOptions(item).map((color) => color.color_name),
        item.description,
        item.base_motorcycle?.name,
        item.base_motorcycle?.segment,
        item.base_motorcycle?.battery_type,
        item.base_motorcycle?.motor_type,
      ].filter(Boolean).join(' '));
      if (query && !searchText.includes(query)) return false;
      if (filters.price && pricing.price <= 0) return false;
      if (filters.price === 'under-30' && pricing.price >= 30_000_000) return false;
      if (filters.price === '30-50' && (pricing.price < 30_000_000 || pricing.price > 50_000_000)) return false;
      if (filters.price === 'over-50' && pricing.price <= 50_000_000) return false;
      if (filters.segment && formatSegmentLabel(item.base_motorcycle?.segment) !== filters.segment) return false;
      if (filters.battery && item.base_motorcycle?.battery_type !== filters.battery) return false;
      if (filters.license === 'true' && item.license_required !== true) return false;
      if (filters.license === 'false' && item.license_required !== false) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      const priceA = getMotorcycleDisplayPricing(a).price;
      const priceB = getMotorcycleDisplayPricing(b).price;
      if (filters.sort === 'price-low') return priceA - priceB;
      if (filters.sort === 'price-high') return priceB - priceA;
      if (filters.sort === 'name') return a.name.localeCompare(b.name, 'vi');
      return Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) || a.name.localeCompare(b.name, 'vi');
    });
  }, [filters, motorcycles]);

  const pageCount = Math.max(1, Math.ceil(filteredMotorcycles.length / pageSize));
  const currentPage = Math.min(filters.page, pageCount);
  const visibleMotorcycles = filteredMotorcycles.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeFilterCount = Number(Boolean(filters.q)) + Number(Boolean(filters.price)) + Number(Boolean(filters.segment)) + Number(Boolean(filters.battery)) + Number(Boolean(filters.license));
  const returnTo = buildReturnPath(filters, isUsed ? '/xe-cu' : '/xe-moi');

  const commitFilters = (patch: Partial<CatalogFilters>, mode: 'push' | 'replace' = 'push') => {
    const next = { ...filters, ...patch };
    setFilters(next);
    writeFilters(next, mode);
  };

  const clearFilters = () => {
    setDraftSearch('');
    commitFilters({ ...initialFilters }, 'push');
  };

  function renderFilterFields() {
    return <div className="space-y-5">
      <div className="space-y-2">
        <span id={`${type}-price-label`} className="block text-sm font-extrabold text-slate-800">Mức giá</span>
        <Select size="lg" aria-labelledby={`${type}-price-label`} value={filters.price} onChange={(price) => commitFilters({ price, page: 1 })} options={priceRanges} />
      </div>
      <div className="space-y-2">
        <span id={`${type}-segment-label`} className="block text-sm font-extrabold text-slate-800">Phân khúc</span>
        <Select size="lg" aria-labelledby={`${type}-segment-label`} value={filters.segment} onChange={(segment) => commitFilters({ segment, page: 1 })} options={[{ value: '', label: 'Tất cả phân khúc' }, ...segments.map((segment) => ({ value: segment, label: segment }))]} />
      </div>
      <div className="space-y-2">
        <span id={`${type}-battery-label`} className="block text-sm font-extrabold text-slate-800">Loại pin</span>
        <Select size="lg" aria-labelledby={`${type}-battery-label`} value={filters.battery} onChange={(battery) => commitFilters({ battery, page: 1 })} options={[{ value: '', label: 'Mọi loại pin' }, ...batteryTypes.map((battery) => ({ value: battery, label: battery }))]} />
      </div>
      <div className="space-y-2">
        <span id={`${type}-license-label`} className="block text-sm font-extrabold text-slate-800">Bằng lái</span>
        <Select<CatalogFilters['license']> size="lg" aria-labelledby={`${type}-license-label`} value={filters.license} onChange={(license) => commitFilters({ license, page: 1 })} options={licenseOptions} />
      </div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc] pb-16">
      <section className="relative isolate overflow-hidden border-b border-blue-100 bg-[#edf4ff]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-36 size-[28rem] rounded-full border-[3.5rem] border-white/60" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-20 size-[19rem] rounded-full border border-blue-200/80" />
        <div className="site-container relative py-9 sm:py-12 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs font-bold text-slate-500"><Link href="/" className="transition hover:text-vf-blue">Trang chủ</Link><span aria-hidden="true" className="mx-2 text-slate-300">/</span><span className="text-slate-700">{isUsed ? 'Xe cũ' : 'Xe mới'}</span></nav>
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-vf-blue"><span aria-hidden="true" className="size-2 rounded-full bg-vf-blue" />Danh mục Xe Điện Phương Anh</p>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">{title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">{description}</p>
          </div>
        </div>
      </section>

      <div className="site-container scroll-mt-24 pt-7 sm:pt-10">
        <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:gap-9">
          <aside className="hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:block" aria-label="Lọc xe">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900"><SlidersHorizontal size={18} className="text-vf-blue" /> Bộ lọc</h2>
              {activeFilterCount > 0 && <button type="button" onClick={clearFilters} className="text-xs font-bold text-vf-blue hover:text-vf-blue-dark">Xóa lọc</button>}
            </div>
            {renderFilterFields()}
          </aside>

          <section aria-label="Danh sách xe" className="min-w-0">
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="relative flex min-h-12 min-w-0 flex-1 items-center" htmlFor={`${type}-search`}>
                  <Search size={18} className="pointer-events-none absolute left-3.5 text-slate-400" aria-hidden="true" />
                  <input id={`${type}-search`} type="search" value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} placeholder="Tìm theo tên xe, màu hoặc pin" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm font-semibold text-slate-800 outline-none transition focus:border-vf-blue focus:bg-white focus:ring-2 focus:ring-blue-100" />
                  {draftSearch && <button type="button" onClick={() => { setDraftSearch(''); commitFilters({ q: '', page: 1 }, 'replace'); }} aria-label="Xóa nội dung tìm kiếm" className="absolute right-2 flex size-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700"><X size={16} /></button>}
                </label>
                <button ref={filterButtonRef} type="button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog" aria-expanded={filtersOpen} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-extrabold text-slate-700 transition hover:border-blue-200 hover:text-vf-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue lg:hidden">
                  <Filter size={17} aria-hidden="true" /> Lọc xe{activeFilterCount > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-vf-blue text-[11px] text-white">{activeFilterCount}</span>}
                </button>
                <Select id={`${type}-sort`} size="lg" prefix="Sắp xếp" aria-label="Sắp xếp" className="sm:w-[240px]" value={filters.sort} onChange={(sort) => commitFilters({ sort, page: 1 })} options={sortOrders} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="text-sm font-bold text-slate-600" aria-live="polite">{loading ? 'Đang tải danh sách…' : `Có ${filteredMotorcycles.length} xe phù hợp`}</p>
                {activeFilterCount > 0 && <button type="button" onClick={clearFilters} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-blue-50 px-3 text-xs font-extrabold text-vf-blue hover:bg-blue-100"><RotateCcw size={13} aria-hidden="true" /> Xóa bộ lọc</button>}
              </div>

              {activeFilterCount > 0 && <div className="flex flex-wrap gap-2">
                {filters.q && <button type="button" onClick={() => { setDraftSearch(''); commitFilters({ q: '', page: 1 }); }} className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-vf-blue">Từ khóa: {filters.q} <span aria-hidden="true">×</span></button>}
                {filters.price && <button type="button" onClick={() => commitFilters({ price: '', page: 1 })} className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-vf-blue">{priceRanges.find((range) => range.value === filters.price)?.label} <span aria-hidden="true">×</span></button>}
                {filters.segment && <button type="button" onClick={() => commitFilters({ segment: '', page: 1 })} className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-vf-blue">{filters.segment} <span aria-hidden="true">×</span></button>}
                {filters.battery && <button type="button" onClick={() => commitFilters({ battery: '', page: 1 })} className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-vf-blue">{filters.battery} <span aria-hidden="true">×</span></button>}
                {filters.license && <button type="button" onClick={() => commitFilters({ license: '', page: 1 })} className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-vf-blue">{filters.license === 'true' ? 'Cần bằng lái' : 'Không cần bằng lái'} <span aria-hidden="true">×</span></button>}
              </div>}
            </div>

            {loading ? <SkeletonGrid /> : requestError ? (
              <div role="alert" className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm sm:p-12">
                <p className="mx-auto flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600"><LoaderCircle size={22} aria-hidden="true" /></p>
                <h2 className="mt-4 text-xl font-extrabold text-slate-900">Chưa tải được danh sách xe</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{requestError} Bộ lọc hiện tại vẫn được giữ lại.</p>
                <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-vf-blue px-5 text-sm font-extrabold text-white hover:bg-vf-blue-dark"><RotateCcw size={16} /> Thử tải lại</button>
              </div>
            ) : filteredMotorcycles.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm sm:px-12">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-500"><SearchX size={25} aria-hidden="true" /></span>
                <h2 className="mt-4 text-xl font-extrabold text-slate-900">{motorcycles.length ? 'Chưa tìm thấy xe phù hợp' : 'Cửa hàng chưa đăng mẫu xe nào'}</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{motorcycles.length ? 'Thử từ khóa khác hoặc xóa bớt bộ lọc để xem thêm xe.' : 'Danh sách sẽ hiển thị tại đây khi có xe được cửa hàng đăng bán.'}</p>
                {motorcycles.length > 0 && <button type="button" onClick={clearFilters} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-extrabold text-slate-700 hover:border-blue-200 hover:text-vf-blue"><RotateCcw size={15} /> Xóa bộ lọc</button>}
              </div>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleMotorcycles.map((motorcycle, index) => <MotorcycleCard key={motorcycle.id} motorcycle={motorcycle} returnTo={returnTo} priority={index < 3} />)}
                </div>
                {pageCount > 1 && <nav aria-label="Phân trang danh sách xe" className="mt-9 flex flex-wrap items-center justify-center gap-2">
                  <button type="button" onClick={() => commitFilters({ page: Math.max(1, currentPage - 1) })} disabled={currentPage <= 1} aria-label="Trang trước" className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:text-vf-blue disabled:cursor-not-allowed disabled:opacity-45"><ChevronLeft size={19} /></button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => <button key={page} type="button" onClick={() => commitFilters({ page })} aria-label={`Trang ${page}`} aria-current={page === currentPage ? 'page' : undefined} className={`size-11 rounded-xl text-sm font-extrabold ${page === currentPage ? 'bg-vf-blue text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:text-vf-blue'}`}>{page}</button>)}
                  <button type="button" onClick={() => commitFilters({ page: Math.min(pageCount, currentPage + 1) })} disabled={currentPage >= pageCount} aria-label="Trang sau" className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:text-vf-blue disabled:cursor-not-allowed disabled:opacity-45"><ChevronRight size={19} /></button>
                </nav>}
              </>
            )}
          </section>
        </div>
      </div>

      {filtersOpen && <div className="fixed inset-0 z-[70] lg:hidden">
        <button type="button" tabIndex={-1} aria-label="Đóng bộ lọc" onClick={() => setFiltersOpen(false)} className="absolute inset-0 bg-slate-950/50" />
        <div ref={filterDialogRef} role="dialog" aria-modal="true" aria-labelledby={`${type}-filter-title`} className="absolute inset-x-0 bottom-0 top-[max(1rem,env(safe-area-inset-top))] flex flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl" style={{ animation: 'fade-in-up 240ms ease-out' }}>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div><h2 id={`${type}-filter-title`} className="text-lg font-extrabold text-slate-950">Lọc xe</h2><p className="mt-0.5 text-xs text-slate-500">{filteredMotorcycles.length} kết quả phù hợp</p></div>
            <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Đóng bộ lọc" className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"><X size={19} /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">{renderFilterFields()}</div>
          <div className="flex gap-3 border-t border-slate-100 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <button type="button" onClick={clearFilters} className="min-h-12 flex-1 rounded-xl border border-slate-200 text-sm font-extrabold text-slate-700 hover:bg-slate-50">Xóa lọc</button>
            <button type="button" onClick={() => setFiltersOpen(false)} className="inline-flex min-h-12 flex-[1.4] items-center justify-center gap-2 rounded-xl bg-vf-blue px-4 text-sm font-extrabold text-white hover:bg-vf-blue-dark">Xem {filteredMotorcycles.length} xe <ArrowRight size={16} /></button>
          </div>
        </div>
      </div>}
    </div>
  );
}
