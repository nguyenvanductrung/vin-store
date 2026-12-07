"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bike, CheckCheck, Eye, EyeOff, Pencil, Plus, SearchX, Trash2, Package } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import type { Motorcycle } from '@/lib/catalog-types';
import { getMotorcycleDisplayPricing } from '@/lib/motorcycle-pricing';
import { getMotorcycleDisplayImage } from '@/lib/motorcycle-image';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, Card, EmptyState, Modal, PageHeader, Pager, SegmentedTabs, TableSkeleton, Thumb, Toolbar, formatNumber, formatVnd } from '@/components/admin/kit';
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
  const [inventoryItem, setInventoryItem] = useState<Motorcycle | null>(null);
  const [inventoryVariantId, setInventoryVariantId] = useState('');
  const [inventoryQuantity, setInventoryQuantity] = useState('0');
  const [inventoryReason, setInventoryReason] = useState('');
  const [inventoryHistory, setInventoryHistory] = useState<{ id: number; delta: number; quantityBefore: number; quantityAfter: number; reason: string; createdAt: string; changedBy?: { name: string } }[]>([]);
  const [inventoryError, setInventoryError] = useState('');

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
  const openInventory = (item: Motorcycle) => {
    const firstVariant = item.colors?.[0];
    setInventoryItem(item);
    setInventoryVariantId(firstVariant?.id ? String(firstVariant.id) : '');
    setInventoryQuantity(String(firstVariant?.quantity ?? item.quantity ?? 0));
    setInventoryReason('');
    setInventoryHistory([]);
    setInventoryError('');
  };
  const saveInventory = async () => {
    if (!inventoryItem) return;
    const quantity = Number(inventoryQuantity);
    if (!Number.isSafeInteger(quantity) || quantity < 0 || inventoryReason.trim().length < 3) {
      setInventoryError('Số lượng phải là số nguyên không âm và cần ghi lý do điều chỉnh.');
      return;
    }
    const response = await adminFetch(`${t.api}/${inventoryItem.id}/inventory`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity, reason: inventoryReason.trim(), ...(inventoryVariantId ? { motorcycleColorId: Number(inventoryVariantId) } : {}) }),
    });
    if (!response.ok) { setInventoryError(await readError(response, 'Không thể cập nhật tồn kho.')); return; }
    toast.success('Đã cập nhật tồn kho', `${inventoryItem.name}: ${quantity} xe`);
    setInventoryItem(null); reload();
  };
  const loadInventoryHistory = async () => {
    if (!inventoryItem) return;
    const response = await adminFetch(`${t.api}/${inventoryItem.id}/inventory-history?page=1&limit=50`);
    if (!response.ok) { setInventoryError(await readError(response, 'Không tải được lịch sử tồn kho.')); return; }
    const result = await response.json() as { data: typeof inventoryHistory };
    setInventoryHistory(result.data);
  };
  const toggleDiscontinued = async (item: Motorcycle) => {
    const response = await adminFetch(`${t.api}/${item.id}/discontinued`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDiscontinued: !item.is_discontinued }),
    });
    if (!response.ok) { toast.error('Không đổi được trạng thái bán', await readError(response, 'Không đổi được trạng thái bán.')); return; }
    toast.success(item.is_discontinued ? 'Đã mở bán lại' : 'Đã ngừng bán', item.name);
    reload();
  };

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
              const availableQuantity = item.colors?.length
                ? item.colors.filter((color) => color.is_active !== false && !color.is_discontinued).reduce((sum, color) => sum + Number(color.quantity ?? 0), 0)
                : Number(item.quantity ?? 0);
              const available = item.stock_status !== 'sold' && !item.is_discontinued && availableQuantity > 0;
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
                    {item.colors?.length ? <span className="mt-1 block text-xs text-slate-500">Tồn theo màu: {item.colors.map((color) => `${color.color_name} ${color.quantity ?? 0}`).join(' · ')}</span> : <span className="mt-1 block text-xs text-slate-500">Tồn kho: {item.quantity ?? 0}</span>}
                    {item.is_discontinued && <span className="mt-1 block text-xs font-semibold text-rose-700">Đã ngừng bán</span>}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-0.5">
                      <Button variant="ghost" size="icon-sm" title="Quản lý tồn kho" aria-label={`Quản lý tồn kho ${item.name}`} disabled={busyId === item.id} onClick={() => openInventory(item)}>
                        <Package size={16} />
                      </Button>
                      <Button variant="ghost" size="icon-sm" title={item.is_discontinued ? 'Mở bán lại' : 'Ngừng bán'} aria-label={item.is_discontinued ? `Mở bán lại ${item.name}` : `Ngừng bán ${item.name}`} onClick={() => void toggleDiscontinued(item)}>
                        {item.is_discontinued ? <Eye size={16} /> : <EyeOff size={16} />}
                      </Button>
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

      <Modal open={Boolean(inventoryItem)} onClose={() => setInventoryItem(null)} title={`Tồn kho · ${inventoryItem?.name ?? ''}`} description="Số lượng tồn luôn là số nguyên không âm. Mọi điều chỉnh được ghi vào lịch sử." size="lg" footer={<><Button variant="secondary" onClick={() => void loadInventoryHistory()}>Xem lịch sử</Button><Button variant="secondary" onClick={() => setInventoryItem(null)}>Đóng</Button><Button variant="primary" onClick={() => void saveInventory()}>Lưu tồn kho</Button></>}>
        {inventoryError && <Alert className="mb-4">{inventoryError}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          {inventoryItem?.colors?.length ? <label className="text-sm font-semibold text-slate-700">Biến thể xe<select value={inventoryVariantId} onChange={(event) => { const id = event.target.value; const variant = inventoryItem.colors?.find((color) => String(color.id) === id); setInventoryVariantId(id); setInventoryQuantity(String(variant?.quantity ?? 0)); }} className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3"><option value="">Tồn cấp xe</option>{inventoryItem.colors.map((color) => <option key={color.id} value={color.id}>{color.color_name} · {color.battery_option || 'Pin chưa chọn'}</option>)}</select></label> : <div className="text-sm font-semibold text-slate-700">Sản phẩm không có biến thể.</div>}
          <label className="text-sm font-semibold text-slate-700">Số lượng<input type="number" min={0} step={1} inputMode="numeric" value={inventoryQuantity} onChange={(event) => setInventoryQuantity(event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3" /></label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Lý do điều chỉnh<input maxLength={300} required minLength={3} value={inventoryReason} onChange={(event) => setInventoryReason(event.target.value)} placeholder="Ví dụ: nhập thêm 2 xe từ nhà cung cấp" className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3" /></label>
        </div>
        <div className="mt-6"><h3 className="font-bold">Lịch sử gần đây</h3>{inventoryHistory.length ? <div className="mt-2 max-h-64 overflow-auto rounded-lg border border-slate-200"><table className="w-full text-left text-xs"><thead className="bg-slate-50"><tr><th className="p-2">Thời gian</th><th className="p-2">Thay đổi</th><th className="p-2">Trước → Sau</th><th className="p-2">Người sửa / lý do</th></tr></thead><tbody>{inventoryHistory.map((entry) => <tr key={entry.id} className="border-t border-slate-100"><td className="p-2">{new Date(entry.createdAt).toLocaleString('vi-VN')}</td><td className="p-2">{entry.delta > 0 ? '+' : ''}{entry.delta}</td><td className="p-2">{entry.quantityBefore} → {entry.quantityAfter}</td><td className="p-2">{entry.changedBy?.name || '—'} · {entry.reason}</td></tr>)}</tbody></table></div> : <p className="mt-2 text-sm text-slate-500">Nhấn “Xem lịch sử” để tải các lần điều chỉnh gần đây.</p>}</div>
      </Modal>
    </div>
  );
}
