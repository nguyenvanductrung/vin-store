"use client";

import * as React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Info, Search, TriangleAlert, X, type IconComponent } from '@/components/icons';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

const vnd = new Intl.NumberFormat('vi-VN');
export const formatVnd = (value: number | string | null | undefined) => `${vnd.format(Number(value || 0))} ₫`;
export const formatNumber = (value: number | string | null | undefined) => vnd.format(Number(value || 0));
export const formatDateTime = (value: string | Date) =>
  new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
export const formatRelative = (value: string | Date) => {
  const diff = (Date.now() - new Date(value).getTime()) / 1000;
  if (diff < 60) return 'Vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} ngày trước`;
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date(value));
};

/* ------------------------------------------------------------------ */
/* Page header                                                         */
/* ------------------------------------------------------------------ */

type PageHeaderProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
};

export function PageHeader({ title, description, backHref, backLabel = 'Quay lại', actions, meta }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        {backHref && (
          <Link href={backHref} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition hover:text-slate-900">
            <ArrowLeft size={15} aria-hidden="true" /> {backLabel}
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          {meta}
        </div>
        {description && <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

type CardProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Remove body padding (for tables / lists that go edge to edge). */
  flush?: boolean;
  id?: string;
};

export function Card({ title, description, actions, footer, children, className, bodyClassName, flush, id }: CardProps) {
  return (
    <section id={id} className={cn('overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn(!flush && 'p-5', bodyClassName)}>{children}</div>
      {footer && <footer className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">{footer}</footer>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stat card                                                           */
/* ------------------------------------------------------------------ */

const statTones = {
  blue: 'bg-blue-50 text-vf-blue',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  violet: 'bg-violet-50 text-violet-600',
  slate: 'bg-slate-100 text-slate-600',
} as const;

export function StatCard({ label, value, hint, icon: Icon, tone = 'blue', href, loading }: {
  label: string; value: React.ReactNode; hint?: React.ReactNode; icon: IconComponent; tone?: keyof typeof statTones; href?: string; loading?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={cn('flex size-9 items-center justify-center rounded-lg', statTones[tone])}><Icon size={20} weight="duotone" aria-hidden="true" /></span>
      </div>
      {loading ? <div className="mt-3 h-8 w-24 animate-pulse rounded bg-slate-100" /> : <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">{value}</p>}
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
    </>
  );
  const cls = 'block rounded-xl border border-slate-200 bg-white p-5 shadow-sm';
  return href ? <Link href={href} className={cn(cls, 'transition hover:border-slate-300 hover:shadow')}>{body}</Link> : <div className={cls}>{body}</div>;
}

/* ------------------------------------------------------------------ */
/* Alerts / states                                                     */
/* ------------------------------------------------------------------ */

const alertTones = {
  info: { cls: 'border-blue-200 bg-blue-50 text-blue-800', icon: Info },
  success: { cls: 'border-emerald-200 bg-emerald-50 text-emerald-800', icon: CheckCircle2 },
  warning: { cls: 'border-amber-200 bg-amber-50 text-amber-900', icon: TriangleAlert },
  danger: { cls: 'border-red-200 bg-red-50 text-red-800', icon: AlertCircle },
} as const;

export function Alert({ tone = 'danger', title, children, onDismiss, className, action }: {
  tone?: keyof typeof alertTones; title?: React.ReactNode; children?: React.ReactNode; onDismiss?: () => void; className?: string; action?: React.ReactNode;
}) {
  const { cls, icon: Icon } = alertTones[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-lg border px-4 py-3 text-sm', cls, className)}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', 'opacity-90')}>{children}</div>}
      </div>
      {action}
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Đóng thông báo" className="-m-1 rounded p-1 opacity-70 transition hover:opacity-100">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }: {
  icon: IconComponent; title: string; description?: React.ReactNode; action?: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400"><Icon size={24} weight="duotone" aria-hidden="true" /></span>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, row) => (
        <tr key={row}>
          {Array.from({ length: columns }).map((__, col) => (
            <td key={col} className="px-4 py-4 first:pl-5 last:pr-5">
              <div className={cn('h-4 animate-pulse rounded bg-slate-100', col === 0 ? 'w-40' : col === columns - 1 ? 'ml-auto w-16' : 'w-24')} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function PageLoader({ label = 'Đang tải dữ liệu…' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-sm text-slate-500" role="status">
      <span className="size-6 animate-spin rounded-full border-2 border-slate-200 border-t-vf-blue" aria-hidden="true" />
      {label}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Form field                                                          */
/* ------------------------------------------------------------------ */

export function Field({ label, htmlFor, required, hint, error, children, className, aside }: {
  label: React.ReactNode; htmlFor?: string; required?: boolean; hint?: React.ReactNode; error?: React.ReactNode; children: React.ReactNode; className?: string; aside?: React.ReactNode;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
          {label}{required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
        </label>
        {aside && <span className="text-xs text-slate-400">{aside}</span>}
      </div>
      {children}
      {error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function Checkbox({ checked, onChange, label, description, id }: {
  checked: boolean; onChange: (checked: boolean) => void; label: React.ReactNode; description?: React.ReactNode; id?: string;
}) {
  const reactId = React.useId();
  const inputId = id ?? reactId;
  return (
    <label htmlFor={inputId} className="flex cursor-pointer items-start gap-3">
      <input id={inputId} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-slate-300 accent-vf-blue" />
      <span>
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-slate-500">{description}</span>}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar / search                                                    */
/* ------------------------------------------------------------------ */

export function SearchInput({ value, onChange, placeholder = 'Tìm kiếm…', className, onSubmit }: {
  value: string; onChange: (value: string) => void; placeholder?: string; className?: string; onSubmit?: () => void;
}) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') onSubmit?.(); }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-vf-blue focus:ring-4 focus:ring-blue-100"
      />
    </div>
  );
}

export function Toolbar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex flex-col gap-3 border-b border-slate-100 px-5 py-3 sm:flex-row sm:items-center', className)}>{children}</div>;
}

export function SegmentedTabs<V extends string>({ value, onChange, items }: {
  value: V; onChange: (value: V) => void; items: { value: V; label: string; count?: number }[];
}) {
  return (
    <div role="tablist" className="inline-flex rounded-lg bg-slate-100 p-1">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium transition',
              active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
            )}
          >
            {item.label}
            {item.count !== undefined && <span className={cn('rounded px-1.5 text-xs tabular-nums', active ? 'bg-slate-100 text-slate-600' : 'text-slate-400')}>{item.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination                                                          */
/* ------------------------------------------------------------------ */

function pageList(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => { if (i && p - sorted[i - 1] > 1) out.push('…'); out.push(p); });
  return out;
}

export function Pager({ page, totalPages, total, pageSize, onChange, unit = 'mục' }: {
  page: number; totalPages: number; total: number; pageSize: number; onChange: (page: number) => void; unit?: string;
}) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = 'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-40';
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:flex-row">
      <p className="text-sm text-slate-500">
        <span className="font-medium text-slate-900 tabular-nums">{from}–{to}</span> trong <span className="font-medium text-slate-900 tabular-nums">{total}</span> {unit}
      </p>
      {totalPages > 1 && (
        <nav aria-label="Phân trang" className="flex items-center gap-1">
          <button type="button" className={cn(btn, 'text-slate-600 hover:bg-slate-100')} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Trang trước"><ChevronLeft size={16} /></button>
          {pageList(page, totalPages).map((p, i) => p === '…'
            ? <span key={`e${i}`} className="px-1 text-slate-400">…</span>
            : <button key={p} type="button" onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined} className={cn(btn, p === page ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100')}>{p}</button>)}
          <button type="button" className={cn(btn, 'text-slate-600 hover:bg-slate-100')} onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Trang sau"><ChevronRight size={16} /></button>
        </nav>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Thumbnail                                                           */
/* ------------------------------------------------------------------ */

export function Thumb({ src, alt, icon: Icon, fit = 'cover', className }: { src?: string | null; alt: string; icon: IconComponent; fit?: 'cover' | 'contain'; className?: string }) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  return (
    <div className={cn('flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50', className)}>
      {showImage
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src!} alt={alt} onError={() => setFailedSrc(src ?? null)} className={cn('size-full', fit === 'cover' ? 'object-cover' : 'object-contain p-1')} loading="lazy" />
        : <Icon size={18} className="text-slate-300" aria-hidden="true" />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

const modalSizes = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' } as const;

export function Modal({ open, onClose, title, description, children, footer, size = 'md', dismissible = true }: {
  open: boolean; onClose: () => void; title: React.ReactNode; description?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; size?: keyof typeof modalSizes; dismissible?: boolean;
}) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => {
      const target = panelRef.current?.querySelector<HTMLElement>('[data-autofocus], input:not([type=hidden]), textarea, button[type=submit]');
      (target ?? panelRef.current)?.focus();
    });
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && dismissible) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose, dismissible]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[900] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]" onClick={() => dismissible && onClose()} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn('relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl outline-none sm:rounded-xl', modalSizes[size])}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-slate-900">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          {dismissible && (
            <button type="button" onClick={onClose} aria-label="Đóng" className="-m-1 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              <X size={18} />
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
