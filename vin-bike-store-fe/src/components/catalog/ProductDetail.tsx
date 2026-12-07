"use client";

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Gauge, Maximize2, Phone, Send, ShieldCheck, X } from '@/components/icons';
import MotorcycleCard, { formatVnd } from '@/components/catalog/MotorcycleCard';
import { apiFetch, customerFetch, getCustomerToken } from '@/lib/api';
import type { Motorcycle } from '@/lib/catalog-types';
import { formatSegmentLabel } from '@/lib/catalog-labels';
import { getMotorcycleDisplayImage } from '@/lib/motorcycle-image';
import { useStoreConfig } from '@/providers/StoreConfigProvider';
import { trackClarityEvent } from '@/lib/clarity';
import { getMotorcycleColorOptions, getMotorcycleDefaultColorIndex } from '@/lib/motorcycle-colors';

function safeReturnPath(value: string | null, fallback: string) {
  if (!value) return fallback;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin || !/^\/xe-(moi|cu)$/.test(url.pathname)) return fallback;
    return `${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}

export default function ProductDetail({ motorcycle }: { motorcycle: Motorcycle }) {
  const router = useRouter();
  const shop = useStoreConfig();
  const isNew = motorcycle.type === 'new';
  const colors = useMemo(() => getMotorcycleColorOptions(motorcycle), [motorcycle]);
  const hasColors = colors.length > 0;
  const usesModelColors = hasColors && !(motorcycle.colors?.length);
  const fallbackPath = isNew ? '/xe-moi' : '/xe-cu';
  const [selectedColorIndex, setSelectedColorIndex] = useState(() => getMotorcycleDefaultColorIndex(motorcycle, colors));
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [related, setRelated] = useState<Motorcycle[]>([]);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeLightboxRef = useRef<HTMLButtonElement>(null);
  const lightboxTriggerRef = useRef<HTMLButtonElement>(null);

  const selectedColor = colors[selectedColorIndex] ?? colors[0];
  const selectedVariant = isNew && !usesModelColors ? motorcycle.colors?.find((color) => color.id === selectedColor?.id) : undefined;
  const images = useMemo(() => {
    const candidates = [
      selectedColor?.image,
      ...(motorcycle.images ?? []),
      ...colors.map((color) => color.image),
    ];
    const seen = new Set<string>();
    return candidates.filter((candidate): candidate is string => {
      const image = getMotorcycleDisplayImage([candidate]);
      if (!image || seen.has(image)) return false;
      seen.add(image);
      return true;
    });
  }, [colors, motorcycle.images, selectedColor?.image]);
  const activeImage = images[Math.min(activeImageIndex, Math.max(0, images.length - 1))];
  const price = Number(selectedVariant?.price ?? motorcycle.price);
  const originalPriceCandidate = Number(selectedVariant ? selectedVariant.original_price ?? 0 : motorcycle.original_price ?? 0);
  const originalPrice = Number.isFinite(originalPriceCandidate) && originalPriceCandidate > price ? originalPriceCandidate : 0;
  const segment = formatSegmentLabel(motorcycle.base_motorcycle?.segment) || 'Xe máy điện VinFast';
  const selectedQuantity = selectedVariant ? Number(selectedVariant.quantity ?? 0) : Number(motorcycle.quantity ?? 0);
  const canOrderSelected = isNew && !motorcycle.is_discontinued && motorcycle.stock_status !== 'sold'
    && (selectedVariant ? selectedVariant.is_active !== false && !selectedVariant.is_discontinued && selectedQuantity > 0 : motorcycle.quantity != null && selectedQuantity > 0 && !motorcycle.colors?.length);
  const stockLabel = motorcycle.is_discontinued
    ? 'Ngừng bán'
    : selectedVariant
      ? selectedQuantity > 0 ? `Còn ${selectedQuantity} xe` : 'Hết hàng'
      : motorcycle.stock_status === 'sold'
    ? 'Đã bán'
    : isNew && Number(motorcycle.quantity ?? 0) > 0
      ? `Có sẵn tại cửa hàng · ${motorcycle.quantity} xe`
      : isNew
        ? motorcycle.colors?.length ? 'Chưa có biến thể còn hàng' : 'Chưa khai báo tồn kho'
        : 'Đang được cửa hàng đăng bán';

  const specs = [
    ['Loại pin', motorcycle.base_motorcycle?.battery_type],
    ['Tốc độ tối đa', motorcycle.base_motorcycle?.max_speed],
    ['Quãng đường mỗi lần sạc', motorcycle.base_motorcycle?.range_per_charge],
    ['Thời gian sạc', motorcycle.base_motorcycle?.charging_time],
    ['Động cơ', [motorcycle.base_motorcycle?.motor_type, motorcycle.base_motorcycle?.nominal_power || motorcycle.base_motorcycle?.max_power].filter(Boolean).join(' · ')],
    ['Kích thước', motorcycle.base_motorcycle?.dimensions],
    ['Khối lượng', motorcycle.base_motorcycle?.weight],
    ['Chiều cao yên', motorcycle.base_motorcycle?.seat_height],
    ['Thể tích cốp', motorcycle.base_motorcycle?.trunk_volume],
    ['Chống nước', motorcycle.base_motorcycle?.waterproofing],
    ['Phanh', motorcycle.base_motorcycle?.brakes],
    ['Đèn', motorcycle.base_motorcycle?.lights],
    ['Bằng lái', motorcycle.license_required === undefined ? undefined : motorcycle.license_required ? 'Cần bằng lái' : 'Không cần bằng lái'],
    ['Số km đã đi', !isNew && motorcycle.odo != null ? `${new Intl.NumberFormat('vi-VN').format(Number(motorcycle.odo))} km` : undefined],
    ['Tình trạng', !isNew ? motorcycle.condition_status : undefined],
  ].filter((item): item is [string, string] => typeof item[1] === 'string' && Boolean(item[1].trim()));

  useEffect(() => {
    trackClarityEvent('product_view');
  }, [motorcycle.id]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRelated() {
      try {
        const response = await apiFetch(`/motorcycles?type=${motorcycle.type}`, { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json() as Motorcycle[];
        if (!controller.signal.aborted && Array.isArray(data)) setRelated(data.filter((item) => item.id !== motorcycle.id).slice(0, 3));
      } catch {
        // Product information stays usable if related items cannot be loaded.
      }
    }
    void loadRelated();
    return () => controller.abort();
  }, [motorcycle.id, motorcycle.type]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const previousOverflow = document.body.style.overflow;
    const returnFocusTarget = lightboxTriggerRef.current;
    document.body.style.overflow = 'hidden';
    closeLightboxRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
        return;
      }
      if (event.key === 'ArrowRight' && images.length > 1) setActiveImageIndex((index) => (index + 1) % images.length);
      if (event.key === 'ArrowLeft' && images.length > 1) setActiveImageIndex((index) => (index - 1 + images.length) % images.length);
      if (event.key === 'Tab' && lightboxRef.current) {
        const items = Array.from(lightboxRef.current.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"])'));
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      returnFocusTarget?.focus();
    };
  }, [images.length, lightboxOpen]);

  const showPrevious = () => setActiveImageIndex((index) => (index - 1 + images.length) % images.length);
  const showNext = () => setActiveImageIndex((index) => (index + 1) % images.length);
  const buildContactMessage = () => [
    `Chào Xe Điện Phương Anh, tôi quan tâm đến xe ${motorcycle.name}.`,
    selectedColor?.color_name ? `Màu: ${selectedColor.color_name}.` : '',
    `Giá đang hiển thị: ${formatVnd(Number.isFinite(price) ? price : 0)}.`,
    `Nhờ cửa hàng xác nhận tình trạng và thông tin hiện tại: ${window.location.href}`,
  ].filter(Boolean).join(' ');

  const contactZalo = () => {
    trackClarityEvent('contact_zalo_click');
    if (!navigator.clipboard?.writeText) return;
    void navigator.clipboard.writeText(buildContactMessage()).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3500);
    }).catch(() => undefined);
  };

  const returnToList = () => {
    if (window.history.length > 1) router.back();
    else router.push(safeReturnPath(new URLSearchParams(window.location.search).get('from'), fallbackPath), { scroll: false });
  };

  const addToCart = async () => {
    if (!getCustomerToken()) {
      router.push(`/tai-khoan/dang-nhap?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    setCartBusy(true);
    setCartMessage('');
    try {
      const response = await customerFetch('/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motorcycleId: motorcycle.id, ...(selectedVariant?.id ? { motorcycleColorId: selectedVariant.id } : {}), quantity: 1 }),
      });
      if (response.status === 401) {
        localStorage.removeItem('customer_token');
        router.push(`/tai-khoan/dang-nhap?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
        return;
      }
      const result = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) throw new Error(result.message || 'Chưa thể thêm xe vào giỏ hàng.');
      setCartMessage('Đã thêm vào giỏ hàng.');
    } catch (error) {
      setCartMessage(error instanceof Error ? error.message : 'Kết nối đang gián đoạn.');
    } finally {
      setCartBusy(false);
    }
  };

  return <div className="min-h-screen bg-[#f7f9fc] pb-28 lg:pb-16">
    <div className="border-b border-slate-200 bg-white/90">
      <div className="site-container flex h-12 items-center justify-between gap-3">
        <button type="button" onClick={returnToList} className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-bold text-slate-600 hover:text-vf-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue"><ArrowLeft size={16} aria-hidden="true" /> Quay lại danh sách</button>
        <nav aria-label="Breadcrumb" className="hidden text-xs font-semibold text-slate-500 sm:block"><Link href="/" className="hover:text-vf-blue">Trang chủ</Link><span aria-hidden="true" className="mx-2">/</span><Link href={fallbackPath} className="hover:text-vf-blue">{isNew ? 'Xe mới' : 'Xe cũ'}</Link><span aria-hidden="true" className="mx-2">/</span><span className="text-slate-700">{motorcycle.name}</span></nav>
      </div>
    </div>

    {copied && <div role="status" aria-live="polite" className="fixed left-1/2 top-24 z-[70] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-bold text-white shadow-xl"><Check size={17} className="shrink-0 text-emerald-300" /> Đã chép nội dung xe để bạn dán vào Zalo</div>}

    <div className="site-container py-6 sm:py-9 lg:py-12">
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)] lg:gap-10 xl:gap-14">
        <section aria-label="Ảnh xe" className="min-w-0">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm sm:aspect-[1.2/1] lg:rounded-[2rem]">
            {activeImage ? <>
              <button ref={lightboxTriggerRef} type="button" onClick={() => setLightboxOpen(true)} aria-label="Mở ảnh xe toàn màn hình" className="absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-vf-blue">
                <img src={activeImage} alt={`${motorcycle.name}${selectedColor?.color_name ? `, màu ${selectedColor.color_name}` : ''}`} decoding="async" fetchPriority="high" className="h-full w-full object-contain p-5 sm:p-8 lg:p-12" />
                <span className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm"><Maximize2 size={17} aria-hidden="true" /></span>
              </button>
              {images.length > 1 && <>
                <button type="button" onClick={showPrevious} aria-label="Ảnh trước" className="absolute left-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-800 shadow-md hover:bg-vf-blue hover:text-white sm:left-4"><ChevronLeft size={20} /></button>
                <button type="button" onClick={showNext} aria-label="Ảnh tiếp theo" className="absolute right-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-800 shadow-md hover:bg-vf-blue hover:text-white sm:right-4"><ChevronRight size={20} /></button>
              </>}
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-sm">{isNew ? 'Xe mới' : 'Xe đã qua sử dụng'}</span>
            </> : <div className="flex h-full items-center justify-center p-6 text-sm font-semibold text-slate-400">Ảnh xe đang được cập nhật</div>}
          </div>

          {images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto pb-2" aria-label="Chọn ảnh xe">
            {images.map((image, index) => <button key={image} type="button" onClick={() => setActiveImageIndex(index)} aria-label={`Xem ảnh ${index + 1}`} aria-pressed={activeImageIndex === index} className={`size-[76px] shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1.5 transition-colors sm:size-[88px] ${activeImageIndex === index ? 'border-vf-blue' : 'border-slate-200 hover:border-blue-200'}`}>
              <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />
            </button>)}
          </div>}
          {selectedColor && !getMotorcycleDisplayImage([selectedColor.image]) && <p className="mt-3 text-sm text-slate-500">Ảnh minh họa của dòng xe. Ảnh màu {selectedColor.color_name} đang được cập nhật.</p>}
        </section>

        <section aria-labelledby="product-title" className="min-w-0 lg:sticky lg:top-24">
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-vf-blue">{segment}{!isNew && motorcycle.year > 0 ? ` · Đời ${motorcycle.year}` : ''}</p>
          <h1 id="product-title" className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">{motorcycle.name}</h1>
          {selectedColor?.color_name && <p className="mt-2 text-sm font-semibold text-slate-600">Màu đang xem: <span className="text-slate-900">{selectedColor.color_name}</span></p>}

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-extrabold ${motorcycle.stock_status === 'sold' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}`}><span aria-hidden="true" className={`size-2 rounded-full ${motorcycle.stock_status === 'sold' ? 'bg-slate-400' : 'bg-emerald-500'}`} />{stockLabel}</span>
              {(selectedVariant?.battery_option || motorcycle.battery_option) && <span className="text-xs font-semibold text-slate-500">{selectedVariant?.battery_option || motorcycle.battery_option}</span>}
            </div>
            <div className="mt-5">
              {originalPrice > 0 && <p className="text-sm font-semibold text-slate-400 line-through">{formatVnd(originalPrice)}</p>}
              <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.12em] text-slate-500">{usesModelColors ? 'Giá tham khảo của dòng xe' : originalPrice > 0 ? 'Giá khuyến mãi' : selectedColor ? `Giá màu ${selectedColor.color_name}` : 'Giá cửa hàng đăng'}</p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{Number.isFinite(price) && price > 0 ? formatVnd(price) : 'Liên hệ'}</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">Liên hệ để xác nhận giá, màu xe và tình trạng hiện tại.</p>
            </div>

            {hasColors && <fieldset className="mt-6 border-t border-slate-100 pt-5">
              <legend className="text-sm font-extrabold text-slate-900">Chọn màu xe</legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {colors.map((color, index) => <button key={`${color.id ?? index}-${color.color_name}`} type="button" onClick={() => { setSelectedColorIndex(index); setActiveImageIndex(0); }} aria-label={`Chọn màu ${color.color_name}`} aria-pressed={selectedColorIndex === index} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold transition-colors ${selectedColorIndex === index ? 'border-vf-blue bg-blue-50 text-vf-blue' : 'border-slate-200 text-slate-700 hover:border-blue-200'}`}>
                  <span aria-hidden="true" className="size-5 rounded-full border border-slate-300" style={{ backgroundColor: color.hex_code }} />{color.color_name}
                </button>)}
              </div>
              {usesModelColors && <p className="mt-3 text-xs leading-5 text-slate-500">Các màu của dòng xe. Liên hệ cửa hàng để xác nhận giá và khả năng đặt màu bạn chọn.</p>}
            </fieldset>}

            {isNew && <div className="mt-6 border-t border-slate-100 pt-5">
              <button type="button" onClick={() => void addToCart()} disabled={!canOrderSelected || cartBusy} className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-vf-blue px-4 text-sm font-extrabold text-white transition hover:bg-vf-blue-dark disabled:cursor-not-allowed disabled:bg-slate-300">{cartBusy ? 'Đang thêm…' : canOrderSelected ? 'Thêm vào giỏ hàng' : stockLabel}</button>
              {cartMessage && <p role={cartMessage.startsWith('Đã thêm') ? 'status' : 'alert'} className={`mt-2 text-sm font-semibold ${cartMessage.startsWith('Đã thêm') ? 'text-emerald-700' : 'text-rose-700'}`}>{cartMessage}</p>}
              <Link href="/dat-lich" className="mt-3 inline-flex min-h-10 w-full items-center justify-center text-sm font-bold text-vf-blue hover:text-vf-blue-dark">Đặt lịch tư vấn hoặc lái thử</Link>
            </div>}

            {(shop.phone || shop.zaloUrl) && <div className="mt-6 hidden grid-cols-2 gap-3 lg:grid">
              {shop.phone && <a href={shop.phoneHref} onClick={() => trackClarityEvent('contact_phone_click')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-vf-blue px-4 text-sm font-extrabold text-white hover:bg-vf-blue-dark"><Phone size={17} aria-hidden="true" /> Gọi cửa hàng</a>}
              {shop.zaloUrl && <a href={shop.zaloUrl} target="_blank" rel="noreferrer" onClick={contactZalo} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-extrabold text-vf-blue hover:bg-blue-100"><Send size={17} aria-hidden="true" /> Nhắn Zalo</a>}
            </div>}
          </div>

          {(!isNew && (motorcycle.odo != null || motorcycle.condition_status)) && <div className="mt-4 grid grid-cols-2 gap-3">
            {motorcycle.odo != null && <div className="rounded-2xl border border-slate-200 bg-white p-4"><Gauge size={18} className="text-vf-blue" aria-hidden="true" /><p className="mt-3 text-xs font-bold text-slate-500">Số km đã đi</p><p className="mt-1 font-extrabold text-slate-900">{new Intl.NumberFormat('vi-VN').format(Number(motorcycle.odo))} km</p></div>}
            {motorcycle.condition_status && <div className="rounded-2xl border border-slate-200 bg-white p-4"><ShieldCheck size={18} className="text-vf-blue" aria-hidden="true" /><p className="mt-3 text-xs font-bold text-slate-500">Tình trạng</p><p className="mt-1 font-extrabold text-slate-900">{motorcycle.condition_status}</p></div>}
          </div>}

          <p className="mt-4 text-xs leading-5 text-slate-500">Thông tin hiển thị theo dữ liệu cửa hàng. Hãy gọi hoặc nhắn trước khi đến để xác nhận mẫu xe còn phù hợp.</p>
        </section>
      </div>

      <section className="mt-10 grid gap-5 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_300px]" aria-label="Thông tin chi tiết xe">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-extrabold text-slate-950 sm:text-2xl">Thông số được cửa hàng cung cấp</h2>
          {specs.length ? <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">
            {specs.map(([label, value]) => <div key={label} className="flex min-w-0 justify-between gap-3 border-b border-slate-100 py-3.5 text-sm"><dt className="text-slate-500">{label}</dt><dd className="max-w-[60%] text-right font-bold text-slate-900">{value}</dd></div>)}
          </dl> : <p className="mt-3 text-sm leading-6 text-slate-600">Cửa hàng chưa cung cấp thêm thông số kỹ thuật cho mẫu xe này.</p>}
        </div>
        <aside className="rounded-3xl bg-[#0b1d36] p-5 text-white sm:p-6">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-blue-200">Cần kiểm tra thêm?</p>
          <h2 className="mt-3 text-xl font-extrabold">Trao đổi trực tiếp với cửa hàng</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">Hỏi về màu xe, giá và tình trạng đăng bán trước khi ghé xem.</p>
          {shop.phone && <a href={shop.phoneHref} onClick={() => trackClarityEvent('contact_phone_click')} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-extrabold text-slate-950 hover:bg-blue-50"><Phone size={16} aria-hidden="true" /> {shop.phone}</a>}
        </aside>
      </section>
    </div>

    {related.length > 0 && <section className="border-t border-slate-200 bg-white py-12 sm:py-16" aria-labelledby="related-title">
      <div className="site-container"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[0.15em] text-vf-blue">Cùng danh mục</p><h2 id="related-title" className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">Xe bạn có thể quan tâm</h2></div><Link href={fallbackPath} className="inline-flex min-h-10 items-center gap-2 text-sm font-extrabold text-vf-blue hover:text-vf-blue-dark">Xem tất cả <ArrowRight size={16} /></Link></div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{related.map((item) => <MotorcycleCard key={item.id} motorcycle={item} />)}</div>
      </div>
    </section>}

    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,35,65,0.08)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-2">
        <div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">{originalPrice > 0 ? 'Giá ưu đãi' : 'Giá đang xem'}</p><p className="truncate text-base font-extrabold text-slate-950">{Number.isFinite(price) && price > 0 ? formatVnd(price) : 'Liên hệ'}</p></div>
        {shop.phone && <a href={shop.phoneHref} onClick={() => trackClarityEvent('contact_phone_click')} aria-label={`Gọi cửa hàng ${shop.phone}`} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-vf-blue px-3 text-xs font-extrabold text-white hover:bg-vf-blue-dark"><Phone size={16} aria-hidden="true" /> Gọi</a>}
        {shop.zaloUrl && <a href={shop.zaloUrl} target="_blank" rel="noreferrer" onClick={contactZalo} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 text-xs font-extrabold text-vf-blue hover:bg-blue-100"><Send size={15} aria-hidden="true" /> Zalo</a>}
      </div>
    </div>

    {lightboxOpen && activeImage && <div ref={lightboxRef} role="dialog" aria-modal="true" aria-label={`Ảnh xe ${motorcycle.name}`} className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/95 p-3 text-white sm:p-6">
      <button type="button" onClick={() => setLightboxOpen(false)} aria-label="Đóng ảnh" ref={closeLightboxRef} className="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white"><X size={21} /></button>
      <button type="button" tabIndex={-1} aria-label="Đóng ảnh nền" onClick={() => setLightboxOpen(false)} className="absolute inset-0 cursor-default" />
      {images.length > 1 && <button type="button" onClick={showPrevious} aria-label="Ảnh trước" className="absolute left-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:left-6"><ChevronLeft size={22} /></button>}
      <figure className="relative z-[1] flex h-full w-full max-w-6xl flex-col items-center justify-center">
        <img src={activeImage} alt={`${motorcycle.name}${selectedColor?.color_name ? `, màu ${selectedColor.color_name}` : ''}`} className="max-h-[calc(100dvh-7rem)] w-full object-contain" />
        <figcaption className="mt-3 text-center text-sm font-semibold text-white/80">{motorcycle.name}{selectedColor?.color_name ? ` · ${selectedColor.color_name}` : ''}{images.length > 1 ? ` · ${activeImageIndex + 1}/${images.length}` : ''}</figcaption>
      </figure>
      {images.length > 1 && <button type="button" onClick={showNext} aria-label="Ảnh tiếp theo" className="absolute right-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:right-6"><ChevronRight size={22} /></button>}
    </div>}
  </div>;
}
