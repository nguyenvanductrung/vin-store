import Link from 'next/link';
import { ArrowRight, Gauge } from '@/components/icons';
import type { Motorcycle } from '@/lib/catalog-types';
import { formatSegmentLabel } from '@/lib/catalog-labels';
import { getMotorcycleDisplayImage } from '@/lib/motorcycle-image';
import { getMotorcycleDisplayPricing } from '@/lib/motorcycle-pricing';
import { getMotorcycleColorOptions } from '@/lib/motorcycle-colors';

const money = new Intl.NumberFormat('vi-VN');

export function formatVnd(value: number) {
  return `${money.format(Math.max(0, Math.round(value)))} ₫`;
}

export default function MotorcycleCard({
  motorcycle,
  returnTo,
  priority = false,
}: {
  motorcycle: Motorcycle;
  returnTo?: string;
  priority?: boolean;
}) {
  const colors = getMotorcycleColorOptions(motorcycle);
  const image = getMotorcycleDisplayImage([
    ...(motorcycle.images ?? []),
    ...colors.map((color) => color.image),
  ]);
  const pricing = getMotorcycleDisplayPricing(motorcycle);
  const hrefParams = new URLSearchParams();
  if (returnTo) hrefParams.set('from', returnTo);
  const detailHref = `/chi-tiet/${encodeURIComponent(motorcycle.slug)}${hrefParams.size ? `?${hrefParams}` : ''}`;
  const isUsed = motorcycle.type === 'old';
  const isSold = motorcycle.stock_status === 'sold';
  const quantity = Number(motorcycle.quantity ?? 0);
  const availability = isSold
    ? 'Đã bán'
    : isUsed
      ? 'Còn xe'
      : quantity > 0
        ? `Có sẵn · ${quantity} xe`
        : 'Có thể đặt';
  const priceLabel = isUsed ? 'Giá bán' : pricing.originalPrice > pricing.price ? 'Giá khuyến mãi' : 'Giá từ';

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_3px_16px_rgba(15,35,65,0.045)] transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_40px_rgba(15,35,65,0.11)]">
      <Link href={detailHref} aria-label={`${motorcycle.name}, ${pricing.price > 0 ? formatVnd(pricing.price) : 'liên hệ cửa hàng'}, xem chi tiết`} className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-vf-blue">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#f3f6fa]">
          {image ? (
            <img
              src={image}
              alt={motorcycle.name}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={priority ? 'high' : 'auto'}
              className="h-full w-full object-contain p-5 transition-transform duration-200 group-hover:scale-[1.035] sm:p-7"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm font-semibold text-slate-400">Ảnh xe đang được cập nhật</div>
          )}
          <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[11px] font-extrabold ${isUsed ? 'bg-slate-900 text-white' : 'bg-white text-vf-blue shadow-sm'}`}>
            {isUsed ? 'Xe đã qua sử dụng' : 'Xe mới'}
          </span>
          {motorcycle.stock_status && (
            <span className={`absolute right-4 top-4 rounded-full border px-3 py-1.5 text-[11px] font-bold ${isSold ? 'border-slate-300 bg-white/90 text-slate-500' : 'border-emerald-100 bg-emerald-50/95 text-emerald-700'}`}>
              {availability}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex min-h-5 items-center gap-2 text-xs font-bold text-slate-500">
            {motorcycle.base_motorcycle?.segment && <span>{formatSegmentLabel(motorcycle.base_motorcycle.segment)}</span>}
            {isUsed && motorcycle.year > 0 && <>{motorcycle.base_motorcycle?.segment && <span aria-hidden="true" className="text-slate-300">·</span>}<span>Đời {motorcycle.year}</span></>}
          </div>
          <h3 className="mt-2 line-clamp-2 min-h-[3.25rem] text-lg font-extrabold leading-[1.45] text-slate-900 transition-colors group-hover:text-vf-blue sm:text-xl">{motorcycle.name}</h3>
          {isUsed && motorcycle.odo != null ? (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500"><Gauge size={15} aria-hidden="true" /> Đã đi {money.format(Number(motorcycle.odo))} km</p>
          ) : colors.length ? (
            <p className="mt-2 text-sm text-slate-500">{colors.length} {motorcycle.colors?.length ? 'màu đang được cửa hàng đăng bán' : 'màu của dòng xe'}</p>
          ) : (
            <p className="mt-2 text-sm text-slate-500">{motorcycle.base_motorcycle?.battery_type || 'Xe máy điện VinFast'}</p>
          )}

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="min-w-0">
              {pricing.originalPrice > pricing.price && <p className="mb-1 truncate text-xs font-semibold text-slate-400 line-through">{formatVnd(pricing.originalPrice)}</p>}
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">{priceLabel}</p>
              <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">{pricing.price > 0 ? formatVnd(pricing.price) : 'Liên hệ'}</p>
            </div>
            <span aria-hidden="true" className="mb-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-vf-blue transition-[background-color,color,transform] duration-150 group-hover:translate-x-0.5 group-hover:bg-vf-blue group-hover:text-white">
              <ArrowRight size={18} />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
