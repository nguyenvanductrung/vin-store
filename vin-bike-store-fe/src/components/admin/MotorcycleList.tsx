"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bike, CheckCheck, Pencil, Plus, SearchX, Trash2 } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import type { Motorcycle } from '@/lib/catalog-types';
import { getMotorcycleDisplayPricing } from '@/lib/motorcycle-pricing';
import { getMotorcycleDisplayImage } from '@/lib/motorcycle-image';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, Card, EmptyState, PageHeader, Pager, SegmentedTabs, TableSkeleton, Thumb, Toolbar, formatNumber, formatVnd } from '@/components/admin/kit';
import { readError, useConfirm, useToast } from '@/components/admin/feedback';

type Kind = 'new' | 'old';
type StockFilter = '' | 'in_stock' | 'out_of_stock';
const PAGE_SIZE = 10;

const copy: Record<Kind, { title: string; description: string; add: string; base: string; api: string; empty: string }> = {
  new: {
    title: 'Xe mới',
    description: 'Xe VinFast mới chính hãng đang hiển thị trên website, giá theo từng màu.',
    add: 'Thêm xe mới',
    base: '/admin/new-motorcycles',
    api: '/admin/new-motorcycles',
    empty: 'Thêm mẫu xe mới đầu tiên để khách có thể xem và đặt trên website.',
  },
  old: {
    title: 'Xe cũ',
    description: 'Xe đã qua sử dụng do cửa hàng thu mua, mỗi xe là một chiếc riêng.',
    add: 'Thêm xe cũ',
    base: '/admin/old-motorcycles',
    api: '/admin/old-motorcycles',
    empty: 'Thêm xe cũ đầu tiên để bắt đầu bán trên website.',
  },
};

export function MotorcycleList({ kind }: { kind: Kind }) {
  const t = copy[kind];
  const toast = useToast();
  const confirm = useConfirm();

  const [stock, setStock] = useState<StockFilter>('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Motorcycle[]>([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (stock) query.set('stock', stock);
    adminFetch(`${t.api}?${query}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(await readError(response, 'Không thể tải danh sách xe.'));
        const data = await response.json() as { data: Motorcycle[]; meta: { totalPages: number; total: number } };
        if (!active) return;
        setItems(data.data);
        setMeta({ total: data.meta.total, totalPages: Math.max(1, data.meta.totalPages) });
        setError('');
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Lỗi kết nối máy chủ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, stock, t.api, reloadKey]);

  const changeStock = (value: StockFilter) => { setStock(value); setPage(1); setLoading(true); };
  const changePage = (value: number) => { setPage(value); setLoading(true); };
  const reload = () => { setLoading(true); setReloadKey((k) => k + 1); };

  const remove = async (item: Motorcycle) => {
    const ok = await confirm({
      title: `Xóa "${item.name}"?`,
      description: 'Xe sẽ bị gỡ khỏi website ngay lập tức. Thao tác này không thể hoàn tác.',
      confirmLabel: 'Xóa xe',
    });
    if (!ok) return;
    setBusyId(item.id);
    try {
      const res = await adminFetch(`${t.api}/${item.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(await readError(res, 'Không thể xóa xe.'));
      toast.success('Đã xóa xe', item.name);
      if (items.length === 1 && page > 1) changePage(page - 1); else reload();
    } catch (removeError) {
      toast.error('Xóa không thành công', removeError instanceof Error ? removeError.message : undefined);
    } finally {
      setBusyId(null);
    }
  };

  const markSold = async (item: Motorcycle) => {
    const ok = await confirm({ title: `Đánh dấu "${item.name}" đã bán?`, description: 'Xe sẽ chuyển sang trạng thái Đã bán và không còn hiển thị là còn hàng.', confirmLabel: 'Đã bán', tone: 'primary' });
    if (!ok) return;
    setBusyId(item.id);
    try {
      const res = await adminFetch(`${t.api}/${item.id}/sold`, { method: 'PATCH' });
      if (!res.ok) throw new Error(await readError(res, 'Không thể cập nhật trạng thái.'));
      toast.success('Đã đánh dấu đã bán', item.name);
      reload();
    } catch (soldError) {
      toast.error('Cập nhật thất bại', soldError instanceof Error ? soldError.message : undefined);
    } finally {
      setBusyId(null);
    }
  };

  const soldLabel = kind === 'old' ? 'Đã bán' : 'Hết hàng';

  return (
    <div>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={<ButtonLink href={`${t.base}/new`} variant="primary"><Plus size={16} /> {t.add}</ButtonLink>}
      />

      {error && <Alert className="mb-4" action={<Button size="sm" variant="secondary" onClick={reload}>Thử lại</Button>}>{error}</Alert>}

      <Card flush>
        <Toolbar className="justify-between">
          <SegmentedTabs<StockFilter>
            value={stock}
            onChange={changeStock}
            items={[
              { value: '', label: 'Tất cả' },
              { value: 'in_stock', label: 'Còn hàng' },
              { value: 'out_of_stock', label: soldLabel },
            ]}
          />
          {!loading && <p className="text-sm text-slate-500"><span className="font-medium text-slate-900 tabular-nums">{formatNumber(meta.total)}</span> xe</p>}
        </Toolbar>

        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Xe</TableHead>
              <TableHead>{kind === 'new' ? 'Màu sắc' : 'Chi tiết'}</TableHead>
              <TableHead className="text-right">{kind === 'new' ? 'Giá từ (kèm pin)' : 'Giá bán'}</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="w-28 text-right"><span className="sr-only">Thao tác</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton rows={6} columns={5} />
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  {stock
                    ? <EmptyState icon={SearchX} title="Không có xe phù hợp" description="Thử chọn bộ lọc khác." action={<Button variant="secondary" size="sm" onClick={() => changeStock('')}>Xem tất cả</Button>} />
                    : <EmptyState icon={Bike} title="Chưa có xe nào" description={t.empty} action={<ButtonLink href={`${t.base}/new`} variant="primary" size="sm"><Plus size={15} /> {t.add}</ButtonLink>} />}
                </td>
              </tr>
            ) : items.map((item) => {
              const pricing = getMotorcycleDisplayPricing(item);
              const image = getMotorcycleDisplayImage([...(item.images ?? []), ...(item.colors ?? []).map((c) => c.image)]);
              const available = item.stock_status !== 'sold';
              return (
                <TableRow key={item.id} className={busyId === item.id ? 'opacity-50' : undefined}>
                  <TableCell>
                    <Link href={`${t.base}/edit/${item.id}`} className="group flex items-center gap-3">
                      <Thumb src={image} alt={item.name} icon={Bike} className="h-12 w-16" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-900 group-hover:text-vf-blue">{item.name}</span>
                        <span className="block text-xs text-slate-500">
                          Đời {item.year}{item.base_motorcycle?.name ? ` · ${item.base_motorcycle.name}` : ''}
                        </span>
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell>
                    {kind === 'new' ? (
                      item.colors?.length ? (
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-1">
                            {item.colors.slice(0, 5).map((c) => (
                              <span key={`${c.hex_code}-${c.color_name}`} title={c.color_name} className="size-4 rounded-full border-2 border-white ring-1 ring-slate-200" style={{ backgroundColor: c.hex_code }} />
                            ))}
                          </div>
                          <span className="text-xs text-slate-500">{item.colors.length} màu</span>
                        </div>
                      ) : item.base_motorcycle?.colors?.some((color) => color.is_active) ? (
                        <div className="space-y-1 text-xs text-slate-500">
                          <div className="flex items-center gap-2">
                            <div className="flex -space-x-1">
                              {item.base_motorcycle.colors.filter((color) => color.is_active).slice(0, 5).map((color) => <span key={color.id} title={color.color_name} className="size-4 rounded-full border-2 border-white ring-1 ring-slate-200" style={{ backgroundColor: color.hex_code }} />)}
                            </div>
                            <span>{item.base_motorcycle.colors.filter((color) => color.is_active).length} màu dòng xe</span>
                          </div>
                          <span className="block text-slate-400">Chưa đặt giá theo màu</span>
                        </div>
                      ) : <span className="text-xs text-slate-400">Chưa có màu</span>
                    ) : (
                      <div className="text-xs leading-5 text-slate-500">
                        <span className="block text-slate-700">{item.color || '—'}</span>
                        {item.odo != null && <span className="block">{formatNumber(item.odo)} km{item.license_plate ? ` · ${item.license_plate}` : ''}</span>}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="block font-semibold tabular-nums text-slate-900">{formatVnd(pricing.price)}</span>
                    {pricing.originalPrice > pricing.price && <span className="block text-xs tabular-nums text-slate-400 line-through">{formatVnd(pricing.originalPrice)}</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant={available ? 'success' : 'neutral'} dot>{available ? 'Còn hàng' : soldLabel}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-0.5">
                      {kind === 'old' && available && (
                        <Button variant="ghost" size="icon-sm" title="Đánh dấu đã bán" aria-label={`Đánh dấu ${item.name} đã bán`} disabled={busyId === item.id} onClick={() => void markSold(item)}>
                          <CheckCheck size={16} />
                        </Button>
                      )}
                      <ButtonLink href={`${t.base}/edit/${item.id}`} variant="ghost" size="icon-sm" title="Chỉnh sửa" aria-label={`Sửa ${item.name}`}>
                        <Pencil size={15} />
                      </ButtonLink>
                      <Button variant="danger-soft" size="icon-sm" title="Xóa" aria-label={`Xóa ${item.name}`} disabled={busyId === item.id} onClick={() => void remove(item)}>
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {!loading && <Pager page={page} totalPages={meta.totalPages} total={meta.total} pageSize={PAGE_SIZE} onChange={changePage} unit="xe" />}
      </Card>
    </div>
  );
}
