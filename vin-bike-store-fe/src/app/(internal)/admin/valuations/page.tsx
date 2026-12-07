"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, ClipboardList, PhoneCall, SearchX } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, Card, EmptyState, PageHeader, SearchInput, SegmentedTabs, TableSkeleton, Toolbar, formatDateTime, formatRelative } from '@/components/admin/kit';
import { readError, useToast } from '@/components/admin/feedback';
import { valuationDocument, valuationStatus, type ValuationDocument, type ValuationStatus } from '@/lib/admin-labels';

type Valuation = {
  id: number; phone: string; brand_model: string; document_type: ValuationDocument | null; year: number; odo_range: string; condition: string; status: ValuationStatus; createdAt: string;
};
type Filter = '' | ValuationStatus;

export default function ValuationsPage() {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState<Valuation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    adminFetch('/admin/valuations?limit=100')
      .then(async (response) => {
        if (!response.ok) throw new Error(await readError(response, 'Không thể tải danh sách yêu cầu định giá.'));
        const payload = await response.json() as { data: Valuation[] };
        if (active) setItems(payload.data);
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Lỗi kết nối máy chủ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const counts = useMemo(() => items.reduce<Record<ValuationStatus, number>>((acc, v) => { acc[v.status] = (acc[v.status] ?? 0) + 1; return acc; }, { pending: 0, reviewed: 0, contacted: 0 }), [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, '');
    return items.filter((v) => (!filter || v.status === filter) && (!q || `${v.phone}${v.brand_model}`.toLowerCase().replace(/\s+/g, '').includes(q)));
  }, [items, filter, query]);

  const markContacted = async (v: Valuation) => {
    try {
      const res = await adminFetch(`/admin/valuations/${v.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'contacted' }) });
      if (!res.ok) throw new Error(await readError(res, 'Không thể cập nhật trạng thái.'));
      setItems((list) => list.map((item) => (item.id === v.id ? { ...item, status: 'contacted' } : item)));
      toast.success('Đã đánh dấu đã liên hệ', v.phone);
    } catch (updateError) {
      toast.error('Cập nhật thất bại', updateError instanceof Error ? updateError.message : undefined);
    }
  };

  return (
    <div>
      <PageHeader title="Định giá xe cũ" description="Yêu cầu khách gửi từ trang Định giá. Gọi lại cho khách và cập nhật trạng thái sau mỗi lần liên hệ." />

      {error && <Alert className="mb-4">{error}</Alert>}

      <Card flush>
        <Toolbar className="justify-between">
          <div className="overflow-x-auto">
            <SegmentedTabs<Filter>
              value={filter}
              onChange={setFilter}
              items={[
                { value: '', label: 'Tất cả', count: items.length },
                { value: 'pending', label: 'Chờ xử lý', count: counts.pending },
                { value: 'reviewed', label: 'Đã xem', count: counts.reviewed },
                { value: 'contacted', label: 'Đã liên hệ', count: counts.contacted },
              ]}
            />
          </div>
          <SearchInput value={query} onChange={setQuery} placeholder="Tìm số điện thoại hoặc dòng xe" className="sm:w-72" />
        </Toolbar>

        <Table className="min-w-[880px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Khách hàng</TableHead>
              <TableHead>Xe</TableHead>
              <TableHead>Giấy tờ</TableHead>
              <TableHead>Số km · tình trạng</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="w-40 text-right"><span className="sr-only">Thao tác</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableSkeleton rows={6} columns={6} /> : filtered.length === 0 ? (
              <tr><td colSpan={6}>
                {items.length === 0
                  ? <EmptyState icon={ClipboardList} title="Chưa có yêu cầu định giá" description="Khi khách gửi yêu cầu từ website, yêu cầu sẽ xuất hiện tại đây." />
                  : <EmptyState icon={SearchX} title="Không có yêu cầu phù hợp" action={<Button size="sm" variant="secondary" onClick={() => { setFilter(''); setQuery(''); }}>Xóa bộ lọc</Button>} />}
              </td></tr>
            ) : filtered.map((v) => {
              const status = valuationStatus[v.status] ?? valuationStatus.pending;
              return (
                <TableRow key={v.id} className="cursor-pointer" onClick={() => router.push(`/admin/valuations/${v.id}`)}>
                  <TableCell>
                    <a href={`tel:${v.phone.replace(/[^+\d]/g, '')}`} onClick={(e) => e.stopPropagation()} className="font-medium tabular-nums text-slate-900 hover:text-vf-blue">{v.phone}</a>
                    <span className="block text-xs text-slate-500" title={formatDateTime(v.createdAt)}>{formatRelative(v.createdAt)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="block font-medium text-slate-900">{v.brand_model}</span>
                    <span className="block text-xs text-slate-500">Đời {v.year}</span>
                  </TableCell>
                  <TableCell className="text-sm">{v.document_type ? valuationDocument[v.document_type] : <span className="text-slate-400">Chưa khai báo</span>}</TableCell>
                  <TableCell>
                    <span className="block tabular-nums">{v.odo_range} km</span>
                    <span className="block max-w-[220px] truncate text-xs text-slate-500" title={v.condition}>{v.condition}</span>
                  </TableCell>
                  <TableCell><Badge variant={status.tone} dot>{status.label}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      {v.status !== 'contacted' && (
                        <Button size="sm" variant="secondary" onClick={() => void markContacted(v)}><PhoneCall size={13} /> Đã liên hệ</Button>
                      )}
                      <Link href={`/admin/valuations/${v.id}`} aria-label={`Xem yêu cầu #${v.id}`} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><ChevronRight size={16} /></Link>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
