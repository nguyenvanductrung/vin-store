"use client";

import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Layers, Pencil, Plus, SearchX, Trash2 } from '@/components/icons';
import { adminFetch, apiFetch } from '@/lib/api';
import type { BaseMotorcycle } from '@/lib/catalog-types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, Card, EmptyState, Field, Modal, PageHeader, SearchInput, TableSkeleton, Toolbar } from '@/components/admin/kit';
import { readError, useConfirm, useToast } from '@/components/admin/feedback';
import { BaseModelColorsEditor, draftColors, type BaseColorDraft } from '@/components/admin/BaseModelColorsEditor';
import { colorErrors } from '@/lib/motorcycle-colors';

type ModelForm = {
  name: string; segment: string; battery_type: string; max_speed: string; range_per_charge: string; charging_time: string; nominal_power: string; motor_type: string;
  weight: string; dimensions: string; seat_height: string; trunk_volume: string; waterproofing: string; brakes: string; lights: string;
};
type Key = keyof ModelForm;

const emptyForm: ModelForm = { name: '', segment: '', battery_type: '', max_speed: '', range_per_charge: '', charging_time: '', nominal_power: '', motor_type: '', weight: '', dimensions: '', seat_height: '', trunk_volume: '', waterproofing: '', brakes: '', lights: '' };

const formFromModel = (m: BaseMotorcycle): ModelForm => ({
  name: m.name, segment: m.segment || '', battery_type: m.battery_type || '', max_speed: m.max_speed || '', range_per_charge: m.range_per_charge || '', charging_time: m.charging_time || '',
  nominal_power: m.nominal_power || m.max_power || '', motor_type: m.motor_type || '', weight: m.weight || '', dimensions: m.dimensions || '', seat_height: m.seat_height || '',
  trunk_volume: m.trunk_volume || '', waterproofing: m.waterproofing || '', brakes: m.brakes || '', lights: m.lights || '',
});

const groups: { title: string; fields: { key: Key; label: string; placeholder?: string; required?: boolean }[] }[] = [
  { title: 'Thông tin chung', fields: [
    { key: 'name', label: 'Tên dòng xe', placeholder: 'VD: VinFast Feliz S', required: true },
    { key: 'segment', label: 'Phân khúc', placeholder: 'VD: Xe máy điện phổ thông' },
  ] },
  { title: 'Động cơ & pin', fields: [
    { key: 'motor_type', label: 'Loại động cơ', placeholder: 'VD: Inhub' },
    { key: 'nominal_power', label: 'Công suất danh định', placeholder: 'VD: 1.800 W' },
    { key: 'battery_type', label: 'Loại pin', placeholder: 'VD: LFP' },
    { key: 'max_speed', label: 'Vận tốc tối đa', placeholder: 'VD: 78 km/h' },
    { key: 'range_per_charge', label: 'Quãng đường / lần sạc', placeholder: 'VD: 198 km' },
    { key: 'charging_time', label: 'Thời gian sạc', placeholder: 'VD: 6 giờ' },
  ] },
  { title: 'Kích thước', fields: [
    { key: 'dimensions', label: 'Dài × rộng × cao', placeholder: 'VD: 1.919 × 702 × 1.131 mm' },
    { key: 'weight', label: 'Khối lượng', placeholder: 'VD: 110 kg' },
    { key: 'seat_height', label: 'Chiều cao yên', placeholder: 'VD: 780 mm' },
    { key: 'trunk_volume', label: 'Thể tích cốp', placeholder: 'VD: 25 lít' },
  ] },
  { title: 'Khung gầm & tiện ích', fields: [
    { key: 'brakes', label: 'Phanh', placeholder: 'VD: Đĩa / Cơ' },
    { key: 'lights', label: 'Hệ thống đèn', placeholder: 'VD: LED' },
    { key: 'waterproofing', label: 'Chống nước', placeholder: 'VD: IP67' },
  ] },
];

export default function BaseModelsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [models, setModels] = useState<BaseMotorcycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ModelForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [colors, setColors] = useState<BaseColorDraft[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch('/base-motorcycles')
      .then(async (response) => {
        if (!response.ok) throw new Error('Không thể tải danh mục dòng xe.');
        const data = await response.json() as BaseMotorcycle[];
        if (active) setModels(data);
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Lỗi kết nối máy chủ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? models.filter((m) => `${m.name} ${m.segment ?? ''}`.toLowerCase().includes(q)) : models;
  }, [models, query]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setColors([]); setFormError(''); setOpen(true); };
  const openEdit = (m: BaseMotorcycle) => { setEditingId(m.id); setForm(formFromModel(m)); setColors(draftColors(m.colors)); setFormError(''); setOpen(true); };
  const close = () => { if (!saving && !uploading) setOpen(false); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || uploading) return;
    if (!form.name.trim()) { setFormError('Nhập tên dòng xe.'); return; }
    if (colorErrors(colors).some(Boolean)) { setFormError('Kiểm tra lại tên và mã màu được đánh dấu bên dưới.'); return; }
    setSaving(true);
    setFormError('');
    try {
      const res = await adminFetch(editingId ? `/base-motorcycles/${editingId}` : '/base-motorcycles', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, name: form.name.trim(), colors: colors.map((color, sort_order) => ({ id: color.id, color_name: color.color_name.trim(), hex_code: color.hex_code, image: color.image || null, is_active: color.is_active, sort_order })) }),
      });
      if (!res.ok) throw new Error(await readError(res, 'Không thể lưu dòng xe. Kiểm tra lại thông tin rồi thử lại.'));
      const saved = await res.json() as BaseMotorcycle;
      setModels((list) => (editingId ? list.map((m) => (m.id === saved.id ? saved : m)) : [saved, ...list]));
      toast.success(editingId ? 'Đã lưu dòng xe' : 'Đã thêm dòng xe', saved.name);
      setOpen(false);
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : 'Không thể lưu dòng xe.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (m: BaseMotorcycle) => {
    const ok = await confirm({
      title: `Xóa dòng xe "${m.name}"?`,
      description: 'Chỉ xóa được dòng xe chưa có xe nào liên kết. Thao tác này không thể hoàn tác.',
      confirmLabel: 'Xóa dòng xe',
    });
    if (!ok) return;
    const res = await adminFetch(`/base-motorcycles/${m.id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Không thể xóa', 'Dòng xe đang được sử dụng bởi xe trong kho.'); return; }
    setModels((list) => list.filter((item) => item.id !== m.id));
    toast.success('Đã xóa dòng xe', m.name);
  };

  return (
    <div>
      <PageHeader
        title="Dòng xe"
        description="Thông số kỹ thuật gốc của từng dòng VinFast. Xe mới và xe cũ đều liên kết tới một dòng xe."
        actions={<Button variant="primary" onClick={openCreate}><Plus size={16} /> Thêm dòng xe</Button>}
      />

      {error && <Alert className="mb-4">{error}</Alert>}

      <Card flush>
        <Toolbar className="justify-between">
          <SearchInput value={query} onChange={setQuery} placeholder="Tìm dòng xe hoặc phân khúc" className="sm:w-80" />
          {!loading && <p className="text-sm text-slate-500"><span className="font-medium text-slate-900">{models.length}</span> dòng xe</p>}
        </Toolbar>
        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Dòng xe</TableHead>
              <TableHead>Phân khúc</TableHead>
              <TableHead>Màu sắc</TableHead>
              <TableHead>Pin</TableHead>
              <TableHead>Tốc độ tối đa</TableHead>
              <TableHead>Quãng đường</TableHead>
              <TableHead className="w-24 text-right"><span className="sr-only">Thao tác</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableSkeleton rows={6} columns={7} /> : filtered.length === 0 ? (
              <tr><td colSpan={7}>
                {models.length === 0
                  ? <EmptyState icon={Layers} title="Chưa có dòng xe" description="Tạo dòng xe trước, sau đó mới thêm được xe vào kho." action={<Button size="sm" variant="primary" onClick={openCreate}><Plus size={15} /> Thêm dòng xe</Button>} />
                  : <EmptyState icon={SearchX} title="Không tìm thấy dòng xe" action={<Button size="sm" variant="secondary" onClick={() => setQuery('')}>Xóa tìm kiếm</Button>} />}
              </td></tr>
            ) : filtered.map((m) => (
              <TableRow key={m.id}>
                <TableCell>
                  <button type="button" onClick={() => openEdit(m)} className="text-left">
                    <span className="block font-medium text-slate-900 hover:text-vf-blue">{m.name}</span>
                    <span className="block text-xs text-slate-500">{[m.motor_type, m.nominal_power || m.max_power].filter(Boolean).join(' · ') || '—'}</span>
                  </button>
                </TableCell>
                <TableCell>{m.segment ? <Badge variant="info">{m.segment}</Badge> : <span className="text-slate-400">—</span>}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(m.colors ?? []).filter((color) => color.is_active).slice(0, 5).map((color) => <span key={color.id} title={color.color_name} aria-label={color.color_name} className="size-4 rounded-full border border-slate-300" style={{ backgroundColor: color.hex_code }} />)}
                    <span className="whitespace-nowrap text-xs text-slate-500">{(m.colors ?? []).filter((color) => color.is_active).length} màu</span>
                  </div>
                </TableCell>
                <TableCell>{m.battery_type || <span className="text-slate-400">—</span>}</TableCell>
                <TableCell className="tabular-nums">{m.max_speed || <span className="text-slate-400">—</span>}</TableCell>
                <TableCell className="tabular-nums">{m.range_per_charge || <span className="text-slate-400">—</span>}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-0.5">
                    <Button variant="ghost" size="icon-sm" onClick={() => openEdit(m)} title="Chỉnh sửa" aria-label={`Sửa ${m.name}`}><Pencil size={15} /></Button>
                    <Button variant="danger-soft" size="icon-sm" onClick={() => void remove(m)} title="Xóa" aria-label={`Xóa ${m.name}`}><Trash2 size={15} /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Modal
        open={open}
        onClose={close}
        size="xl"
        title={editingId ? 'Sửa dòng xe' : 'Thêm dòng xe'}
        description="Chỉ tên dòng xe là bắt buộc; các thông số còn lại hiển thị ở trang chi tiết xe."
        footer={
          <>
            <Button variant="secondary" onClick={close} disabled={saving || uploading}>Hủy</Button>
            <Button type="submit" form="base-model-form" variant="primary" isLoading={saving} disabled={uploading}>{editingId ? 'Lưu thay đổi' : 'Thêm dòng xe'}</Button>
          </>
        }
      >
        <form id="base-model-form" onSubmit={submit} className="space-y-6">
          {formError && <Alert onDismiss={() => setFormError('')}>{formError}</Alert>}
          <fieldset disabled={saving || uploading} className="space-y-6">
          {groups.map((group) => (
            <fieldset key={group.title}>
              <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{group.title}</legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.fields.map((f) => (
                  <Field key={f.key} label={f.label} htmlFor={`bm-${f.key}`} required={f.required}>
                    <Input id={`bm-${f.key}`} required={f.required} value={form[f.key]} onChange={(e) => setForm((v) => ({ ...v, [f.key]: e.target.value }))} placeholder={f.placeholder} />
                  </Field>
                ))}
              </div>
            </fieldset>
          ))}
          <BaseModelColorsEditor key={editingId ?? 'new'} colors={colors} onChange={setColors} uploading={uploading} onUploadingChange={setUploading} />
          </fieldset>
        </form>
      </Modal>
    </div>
  );
}
