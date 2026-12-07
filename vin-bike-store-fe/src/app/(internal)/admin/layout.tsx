"use client";

import { type ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bike, ChevronRight, ClipboardList, ExternalLink, History, Layers, LayoutDashboard, LogOut, Menu, Newspaper, Package, Settings, X, type IconComponent,
} from '@/components/icons';
import { apiFetch, adminFetch, getAdminToken } from '@/lib/api';
import { cn } from '@/lib/utils';
import { AdminFeedbackProvider } from '@/components/admin/feedback';

type NavItem = { href: string; label: string; icon: IconComponent; badgeKey?: 'pendingValuations' };
const navGroups: { label?: string; items: NavItem[] }[] = [
  { items: [{ href: '/admin/dashboard', label: 'Tổng quan', icon: LayoutDashboard }] },
  {
    label: 'Kho hàng',
    items: [
      { href: '/admin/base-models', label: 'Dòng xe', icon: Layers },
      { href: '/admin/new-motorcycles', label: 'Xe mới', icon: Bike },
      { href: '/admin/old-motorcycles', label: 'Xe cũ', icon: History },
      { href: '/admin/accessories', label: 'Phụ kiện', icon: Package },
    ],
  },
  {
    label: 'Khách hàng',
    items: [{ href: '/admin/valuations', label: 'Định giá xe cũ', icon: ClipboardList, badgeKey: 'pendingValuations' }],
  },
  { label: 'Nội dung', items: [{ href: '/admin/articles', label: 'Tin tức & Blog', icon: Newspaper }] },
  { label: 'Hệ thống', items: [{ href: '/admin/settings', label: 'Cấu hình cửa hàng', icon: Settings }] },
];

const crumbLabels: Record<string, string> = {
  dashboard: 'Tổng quan',
  'base-models': 'Dòng xe',
  'new-motorcycles': 'Xe mới',
  'old-motorcycles': 'Xe cũ',
  accessories: 'Phụ kiện',
  valuations: 'Định giá xe cũ',
  articles: 'Tin tức & Blog',
  settings: 'Cấu hình cửa hàng',
  new: 'Thêm mới',
  edit: 'Chỉnh sửa',
};

function buildCrumbs(pathname: string) {
  const parts = pathname.split('/').filter(Boolean).slice(1); // drop "admin"
  const crumbs: { label: string; href?: string }[] = [];
  let href = '/admin';
  parts.forEach((part, index) => {
    href += `/${part}`;
    const next = parts[index + 1];
    if (part === 'edit' && next) return; // "edit/12" → single "Chỉnh sửa" crumb
    const label = crumbLabels[part] ?? (/^\d+$/.test(part) ? (parts[index - 1] === 'edit' ? 'Chỉnh sửa' : `#${part}`) : part);
    crumbs.push({ label, href: index < parts.length - 1 ? href : undefined });
  });
  return crumbs;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';
  const [authChecked, setAuthChecked] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badges, setBadges] = useState<{ pendingValuations?: number }>({});

  useEffect(() => {
    if (isLoginPage) return;
    if (!getAdminToken()) { router.replace('/admin/login'); return; }
    const frameId = window.requestAnimationFrame(() => setAuthChecked(true));
    return () => window.cancelAnimationFrame(frameId);
  }, [isLoginPage, router]);

  // Pending-valuation badge in the sidebar (refreshes on navigation)
  useEffect(() => {
    if (isLoginPage || !authChecked) return;
    let active = true;
    adminFetch('/admin/dashboard')
      .then(async (res) => {
        if (!res.ok || !active) return;
        const data = await res.json() as { counts?: { pendingValuations?: number } };
        setBadges({ pendingValuations: data.counts?.pendingValuations ?? 0 });
      })
      .catch(() => {});
    return () => { active = false; };
  }, [isLoginPage, authChecked, pathname]);

  // Close the mobile drawer when the route changes
  useEffect(() => {
    if (!mobileOpen) return;
    const frame = requestAnimationFrame(() => setMobileOpen(false));
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleLogout = async () => {
    try { await apiFetch('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    localStorage.removeItem('admin_token');
    router.push('/admin/login');
  };

  if (isLoginPage) return <AdminFeedbackProvider>{children}</AdminFeedbackProvider>;

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        <span className="mr-3 size-5 animate-spin rounded-full border-2 border-slate-200 border-t-vf-blue" aria-hidden="true" />
        Đang xác thực…
      </div>
    );
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const crumbs = buildCrumbs(pathname);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
        <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-v2.png" alt="" className="h-9 w-auto object-contain" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-bold text-slate-900">Xe Điện Phương Anh</span>
            <span className="block text-xs font-medium text-slate-500">Trang quản trị</span>
          </span>
        </Link>
      </div>

      <nav aria-label="Điều hướng quản trị" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navGroups.map((group, index) => (
          <div key={group.label ?? index}>
            {group.label && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.label}</p>}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                const badge = item.badgeKey ? badges[item.badgeKey] : undefined;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                        active ? 'bg-blue-50 text-vf-blue' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                      )}
                    >
                      <Icon size={18} weight={active ? 'duotone' : 'regular'} aria-hidden="true" className={cn('shrink-0', active ? 'text-vf-blue' : 'text-slate-400 group-hover:text-slate-600')} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {badge ? <span className="rounded-full bg-amber-100 px-1.5 text-xs font-semibold tabular-nums text-amber-700">{badge}</span> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">AD</span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-semibold text-slate-900">Quản trị viên</span>
            <span className="block truncate text-xs text-slate-500">admin</span>
          </span>
          <button type="button" onClick={() => void handleLogout()} title="Đăng xuất" aria-label="Đăng xuất" className="rounded-md p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AdminFeedbackProvider>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">{sidebar}</aside>

        {/* Mobile drawer */}
        {mobileOpen && <button type="button" aria-label="Đóng menu" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)} />}
        <aside
          id="admin-navigation"
          className={cn('fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white shadow-xl transition-transform duration-200 lg:hidden', mobileOpen ? 'translate-x-0' : '-translate-x-full')}
          aria-hidden={!mobileOpen}
        >
          <button type="button" onClick={() => setMobileOpen(false)} aria-label="Đóng menu" className="absolute right-3 top-4 rounded-md p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
          {sidebar}
        </aside>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
            <button
              type="button"
              className="-ml-1 rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Mở menu quản trị"
              aria-controls="admin-navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>

            <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
              <ol className="flex items-center gap-1.5 text-sm">
                {crumbs.map((crumb, index) => (
                  <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
                    {index > 0 && <ChevronRight size={14} className="shrink-0 text-slate-300" aria-hidden="true" />}
                    {crumb.href
                      ? <Link href={crumb.href} className="truncate text-slate-500 transition hover:text-slate-900">{crumb.label}</Link>
                      : <span className="truncate font-medium text-slate-900" aria-current="page">{crumb.label}</span>}
                  </li>
                ))}
              </ol>
            </nav>

            <a href="/" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900">
              <ExternalLink size={15} aria-hidden="true" /><span className="hidden sm:inline">Xem website</span>
            </a>
          </header>

          <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </AdminFeedbackProvider>
  );
}
