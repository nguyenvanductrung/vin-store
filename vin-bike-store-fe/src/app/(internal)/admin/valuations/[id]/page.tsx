"use client";

import { useParams } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';
import { Check, ImageOff, MessageCircle, Phone } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, Card, EmptyState, PageHeader, PageLoader, formatDateTime } from '@/components/admin/kit';
import { readError, useToast } from '@/components/admin/feedback';
import { valuationDocument, valuationStatus, type ValuationDocument, type ValuationStatus } from '@/lib/admin-labels';
import { cn } from '@/lib/utils';

type Valuation = {
  id: number; phone: string; brand_model: string; document_type: ValuationDocument | null; year: number; odo_range: string; condition: string;
  note: string | null; images: string[]; status: ValuationStatus; createdAt: string;
};

const steps: ValuationStatus[] = ['pending', 'reviewed', 'contacted'];

export default function ValuationDetailPage() {
  const params = useParams<{ id: string }>();
  const toast = useToast();
  const [valuation, setValuation] = useState<Valuation | null>(null);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<ValuationStatus | null>(null);

  useEffect(() => {
    let active = true;
    adminFetch(`/admin/valuations/${params.id}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 404 ? 'Không tìm thấy yêu cầu định giá.' : await readError(response, 'Không thể tải dữ liệu yêu cầu.'));
        const data = await response.json() as Valuation;
        if (active) setValuation(data);
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Không thể tải dữ liệu yêu cầu.'); });
    return () => { active = false; };
  }, [params.id]);

  const updateStatus = async (status: ValuationStatus) => {
    if (!valuation) return;
    setUpdating(status);
    try {
      const res = await adminFetch(`/admin/valuations/${valuation.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      if (!res.ok) throw new Error(await readError(res, 'Không thể cập nhật trạng thái.'));
      setValuation((v) => (v ? { ...v, status } : v));
      toast.success('Đã cập nhật trạng thái', valuationStatus[status].label);
    } catch (updateError) {
      toast.error('Cập nhật thất bại', updateError instanceof Error ? updateError.message : undefined);
    } finally {
      setUpdating(null);
    }
  };

  if (error) return <div><PageHeader title="Yêu cầu định giá" backHref="/admin/valuations" backLabel="Định giá xe cũ" /><Alert>{error}</Alert></div>;
  if (!valuation) return <PageLoader />;

  const status = valuationStatus[valuation.status] ?? valuationStatus.pending;
  const tel = valuation.phone.replace(/[^+\d]/g, '');
  const zalo = tel.replace(/^\+?84/, '0');
  const currentStep = steps.indexOf(valuation.status);

  const facts: { label: string; value: ReactNode }[] = [
    { label: 'Dòng xe', value: valuation.brand_model },
    { label: 'Đời xe', value: valuation.year },
    { label: 'Số km đã đi', value: `${valuation.odo_range} km` },
    { label: 'Giấy tờ', value: valuation.document_type ? valuationDocument[valuation.document_type] : 'Chưa khai báo' },
  ];

  return (
    <div>
      <PageHeader
        title={`Yêu cầu #${valuation.id}`}
        backHref="/admin/valuations"
        backLabel="Định giá xe cũ"
        description={`Gửi lúc ${formatDateTime(valuation.createdAt)}`}
        meta={<Badge variant={status.tone} dot>{status.label}</Badge>}
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Thông tin xe">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{f.label}</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">{f.value}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Tình trạng khách mô tả</dt>
                <dd className="mt-1 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-800">{valuation.condition}</dd>
              </div>
              {valuation.note && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Ghi chú của khách</dt>
                  <dd className="mt-1 whitespace-pre-line rounded-lg border-l-2 border-vf-blue bg-blue-50/40 px-3 py-2.5 text-sm text-slate-800">{valuation.note}</dd>
                </div>
              )}
            </dl>
          </Card>

          <Card title="Hình ảnh khách gửi" description={valuation.images.length ? `${valuation.images.length} ảnh · bấm để xem kích thước đầy đủ` : undefined} flush={!valuation.images.length}>
            {valuation.images.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {valuation.images.map((image, index) => (
                  <a key={image} href={image} target="_blank" rel="noreferrer" className="group aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt={`Ảnh xe ${index + 1}`} className="size-full object-cover transition group-hover:scale-[1.02]" />
                  </a>
                ))}
              </div>
            ) : <EmptyState icon={ImageOff} title="Khách chưa gửi ảnh" />}
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          <Card title="Liên hệ khách">
            <p className="text-xl font-semibold tabular-nums tracking-tight text-slate-900">{valuation.phone}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={`tel:${tel}`} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-vf-blue text-sm font-semibold text-white shadow-sm transition hover:bg-vf-blue-dark"><Phone size={15} /> Gọi</a>
              <a href={`https://zalo.me/${zalo}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"><MessageCircle size={15} /> Zalo</a>
            </div>
          </Card>

          <Card title="Tiến trình xử lý">
            <ol className="space-y-1">
              {steps.map((step, index) => {
                const done = index <= currentStep;
                const isCurrent = index === currentStep;
                return (
                  <li key={step}>
                    <button
                      type="button"
                      disabled={isCurrent || updating !== null}
                      onClick={() => void updateStatus(step)}
                      className={cn('flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition', isCurrent ? 'bg-slate-50' : 'hover:bg-slate-50 disabled:hover:bg-transparent')}
                    >
                      <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold', done ? 'border-vf-blue bg-vf-blue text-white' : 'border-slate-300 text-slate-400')}>
                        {updating === step ? <span className="size-3 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : done ? <Check size={13} strokeWidth={3} /> : index + 1}
                      </span>
                      <span className={cn('flex-1', done ? 'font-medium text-slate-900' : 'text-slate-500')}>{valuationStatus[step].label}</span>
                      {isCurrent && <span className="text-xs text-slate-400">Hiện tại</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
            {valuation.status !== 'contacted' && (
              <Button variant="primary" className="mt-4 w-full" isLoading={updating === 'contacted'} onClick={() => void updateStatus('contacted')}>
                {updating !== 'contacted' && <Check size={16} />} Đánh dấu đã liên hệ
              </Button>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
