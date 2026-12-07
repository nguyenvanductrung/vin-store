"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Bike, ClipboardList, Clock3, History, Inbox, Newspaper, Package, Plus } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Alert, Card, EmptyState, PageHeader, StatCard, formatNumber, formatRelative } from '@/components/admin/kit';
import { valuationStatus, type ValuationStatus } from '@/lib/admin-labels';

type Summary = {
  counts: { motorcycles: number; accessoryStock: number; valuations: number; pendingValuations: number };
  recent: { valuations: { id: number; phone: string; brand_model: string; status: ValuationStatus; createdAt: string }[] };
};

const quickActions = [
  { href: '/admin/new-motorcycles/new', label: 'Thêm xe mới', icon: Bike },
  { href: '/admin/old-motorcycles/new', label: 'Thêm xe cũ', icon: History },
  { href: '/admin/accessories/new', label: 'Thêm phụ kiện', icon: Package },
  { href: '/admin/articles/new', label: 'Viết bài mới', icon: Newspaper },
];

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminFetch('/admin/dashboard')
      .then(async (response) => {
        if (!response.ok) throw new Error('Không thể tải số liệu tổng quan.');
        const data = await response.json() as Summary;
        if (active) setSummary(data);
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Lỗi kết nối máy chủ.'); });
    return () => { active = false; };
  }, []);

  const loading = !summary && !error;
  const counts = summary?.counts;
  const today = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  return (
    <div>
      <PageHeader title="Tổng quan" description={<span className="capitalize">{today}</span>} />

      {error && <Alert className="mb-6">{error}</Alert>}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Xe đang bán" value={formatNumber(counts?.motorcycles)} hint="Xe mới và xe cũ còn hàng" icon={Bike} tone="blue" href="/admin/new-motorcycles" loading={loading} />
        <StatCard label="Phụ kiện tồn kho" value={formatNumber(counts?.accessoryStock)} hint="Tổng số lượng trong kho" icon={Package} tone="violet" href="/admin/accessories" loading={loading} />
        <StatCard label="Yêu cầu định giá" value={formatNumber(counts?.valuations)} hint="Tổng số yêu cầu đã nhận" icon={ClipboardList} tone="emerald" href="/admin/valuations" loading={loading} />
        <StatCard
          label="Chờ xử lý"
          value={formatNumber(counts?.pendingValuations)}
          hint={counts?.pendingValuations ? 'Cần liên hệ khách sớm' : 'Không có yêu cầu tồn đọng'}
          icon={Clock3}
          tone="amber"
          href="/admin/valuations"
          loading={loading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          title="Yêu cầu định giá gần đây"
          description="Khách hàng gửi qua trang Định giá xe cũ"
          actions={<Link href="/admin/valuations" className="inline-flex items-center gap-1 text-sm font-medium text-vf-blue hover:text-vf-blue-dark">Xem tất cả <ArrowRight size={14} /></Link>}
          flush
        >
          {loading ? (
            <ul className="divide-y divide-slate-100">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="size-9 animate-pulse rounded-full bg-slate-100" />
                  <div className="flex-1 space-y-2"><div className="h-3.5 w-48 animate-pulse rounded bg-slate-100" /><div className="h-3 w-24 animate-pulse rounded bg-slate-100" /></div>
                </li>
              ))}
            </ul>
          ) : summary && summary.recent.valuations.length ? (
            <ul className="divide-y divide-slate-100">
              {summary.recent.valuations.map((valuation) => {
                const status = valuationStatus[valuation.status] ?? valuationStatus.pending;
                return (
                  <li key={valuation.id}>
                    <Link href={`/admin/valuations/${valuation.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-slate-50">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"><ClipboardList size={16} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900">{valuation.brand_model}</span>
                        <span className="block text-xs text-slate-500">{valuation.phone} · {formatRelative(valuation.createdAt)}</span>
                      </span>
                      <Badge variant={status.tone} dot>{status.label}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState icon={Inbox} title="Chưa có yêu cầu nào" description="Yêu cầu định giá mới từ khách hàng sẽ xuất hiện tại đây." />
          )}
        </Card>

        <Card title="Thao tác nhanh">
          <ul className="space-y-1.5">
            {quickActions.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="group flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50/50 hover:text-vf-blue">
                  <span className="flex size-8 items-center justify-center rounded-md bg-slate-100 text-slate-500 transition group-hover:bg-white group-hover:text-vf-blue"><Icon size={17} weight="duotone" /></span>
                  <span className="flex-1">{label}</span>
                  <Plus size={15} className="text-slate-300 transition group-hover:text-vf-blue" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
