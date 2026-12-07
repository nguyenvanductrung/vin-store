"use client";

import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Package, Pencil, Plus, SearchX, Trash2 } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import type { Accessory } from '@/lib/catalog-types';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, Card, EmptyState, Modal, PageHeader, SearchInput, SegmentedTabs, TableSkeleton, Thumb, Toolbar, formatNumber, formatVnd } from '@/components/admin/kit';
import { readError, useConfirm, useToast } from '@/components/admin/feedback';
import { AccessoryFields, accessoryPayload, type AccessoryValues } from '@/components/admin/AccessoryFields';

const LOW_STOCK = 3;
const toValues = (item: Accessory): AccessoryValues => ({
  name: item.name, category: item.category, price: String(item.price), quantity: String(item.quantity), description: item.description || '', is_active: item.is_active, images: [...item.images],
});

export default function AdminAccessoriesPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [items, setItems] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');

  const [editing, setEditing] = useState<Accessory | null>(null);
  const [form, setForm] = useState<AccessoryValues | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    adminFetch('/admin/accessories?page=1&limit=100')
      .then(async (response) => {
        if (!response.ok) throw new Error(await readError(response, 'Không thể tải danh sách phụ kiện.'));
        const payload = await response.json() as { data: Accessory[] };
        if (active) setItems(payload.data);
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Lỗi kết nối máy chủ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((i) => counts.set(i.category, (counts.get(i.category) ?? 0) + 1));
    return [...counts.entries()].map(([value, count]) => ({ value, label: value, count }));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => (!category || i.category === category) && (!q || i.name.toLowerCase().includes(q)));
  }, [items, query, category]);

  const openEdit = (item: Accessory) => { setEditing(item); setForm(toValues(item)); setFormError(''); };
  const closeEdit = () => { if (saving) return; setEditing(null); setForm(null); };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing || !form || uploading) return;
    setSaving(true);
    setFormError('');
    try {
      const res = await adminFetch(`/admin/accessories/${editing.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(accessoryPayload(form)) });
      if (!res.ok) throw new Error(await readError(res, 'Không thể cập nhật phụ kiện.'));
      const saved = await res.json() as Accessory;
      setItems((list) => list.map((i) => (i.id === saved.id ? saved : i)));
      toast.success('Đã lưu phụ kiện', saved.name);
      setEditing(null); setForm(null);
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : 'Không thể cập nhật phụ kiện.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: Accessory) => {
    const ok = await confirm({ title: `Xóa "${item.name}"?`, description: 'Phụ kiện sẽ bị gỡ khỏi website. Thao tác này không thể hoàn tác.', confirmLabel: 'Xóa phụ kiện' });
    if (!ok) return;
    const res = await adminFetch(`/admin/accessories/${item.id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Không thể xóa phụ kiện', await readError(res, '')); return; }
    setItems((list) => list.filter((i) => i.id !== item.id));
    toast.success('Đã xóa phụ kiện', item.name);
  };

  return (
    <div>
      <PageHeader
        title="Phụ kiện"
        description="Sạc, pin, thảm và các phụ kiện bán kèm."
        actions={<ButtonLink href="/admin/accessories/new" variant="primary"><Plus size={16} /> Thêm phụ kiện</ButtonLink>}
      />

      {error && <Alert className="mb-4">{error}</Alert>}

      <Card flush>
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Tìm theo tên phụ kiện" className="sm:w-72" />
          {categories.length > 1 && (
            <div className="overflow-x-auto">
              <SegmentedTabs value={category} onChange={setCategory} items={[{ value: '', label: 'Tất cả', count: items.length }, ...categories]} />
            </div>
          )}
        </Toolbar>

        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Phụ kiện</TableHead>
              <TableHead>Danh mục</TableHead>
              <TableHead className="text-right">Giá bán</TableHead>
              <TableHead className="text-right">Tồn kho</TableHead>
              <TableHead>Hiển thị</TableHead>
              <TableHead className="w-24 text-right"><span className="sr-only">Thao tác</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableSkeleton rows={6} columns={6} /> : filtered.length === 0 ? (
              <tr><td colSpan={6}>
                {items.length === 0
                  ? <EmptyState icon={Package} title="Chưa có phụ kiện" description="Thêm phụ kiện đầu tiên để bán kèm xe." action={<ButtonLink href="/admin/accessories/new" variant="primary" size="sm"><Plus size={15} /> Thêm phụ kiện</ButtonLink>} />
                  : <EmptyState icon={SearchX} title="Không tìm thấy phụ kiện" description="Thử từ khóa hoặc danh mục khác." action={<Button size="sm" variant="secondary" onClick={() => { setQuery(''); setCategory(''); }}>Xóa bộ lọc</Button>} />}
              </td></tr>
            ) : filtered.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <button type="button" onClick={() => openEdit(item)} className="group flex items-center gap-3 text-left">
                    <Thumb src={item.images[0]} alt={item.name} icon={Package} fit="contain" />
                    <span className="min-w-0">
                      <span className="block max-w-xs truncate font-medium text-slate-900 group-hover:text-vf-blue">{item.name}</span>
                      {item.description && <span className="block max-w-xs truncate text-xs text-slate-500">{item.description}</span>}
                    </span>
                  </button>
                </TableCell>
                <TableCell><Badge variant="neutral">{item.category}</Badge></TableCell>
                <TableCell className="text-right font-semibold tabular-nums text-slate-900">{formatVnd(item.price)}</TableCell>
                <TableCell className="text-right">
                  {item.quantity <= 0
                    ? <Badge variant="danger">Hết hàng</Badge>
                    : item.quantity <= LOW_STOCK
                      ? <Badge variant="warning">Sắp hết · {item.quantity}</Badge>
                      : <span className="font-medium tabular-nums text-slate-700">{formatNumber(item.quantity)}</span>}
                </TableCell>
                <TableCell>{item.is_active ? <Badge variant="success" dot>Đang hiển thị</Badge> : <Badge variant="neutral" dot>Đã ẩn</Badge>}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-0.5">
                    <Button variant="ghost" size="icon-sm" onClick={() => openEdit(item)} title="Chỉnh sửa" aria-label={`Sửa ${item.name}`}><Pencil size={15} /></Button>
                    <Button variant="danger-soft" size="icon-sm" onClick={() => void remove(item)} title="Xóa" aria-label={`Xóa ${item.name}`}><Trash2 size={15} /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!loading && filtered.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
            Hiển thị <span className="font-medium text-slate-900">{filtered.length}</span> / {items.length} phụ kiện
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(editing && form)}
        onClose={closeEdit}
        size="lg"
        title="Sửa phụ kiện"
        description={editing?.name}
        footer={
          <>
            <Button variant="secondary" onClick={closeEdit} disabled={saving}>Hủy</Button>
            <Button type="submit" form="accessory-edit-form" variant="primary" isLoading={saving} disabled={uploading}>Lưu thay đổi</Button>
          </>
        }
      >
        {form && (
          <form id="accessory-edit-form" onSubmit={save} className="space-y-5">
            {formError && <Alert onDismiss={() => setFormError('')}>{formError}</Alert>}
            <AccessoryFields idPrefix="acc-edit" values={form} onChange={(patch) => setForm((v) => (v ? { ...v, ...patch } : v))} onUploadingChange={setUploading} />
          </form>
        )}
      </Modal>
    </div>
  );
}
