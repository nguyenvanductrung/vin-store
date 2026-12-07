"use client";

import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bike, ImagePlus, Palette, Plus, RefreshCw, Save, Trash2 } from '@/components/icons';
import { adminFetch, apiFetch } from '@/lib/api';
import type { BaseMotorcycle, BaseMotorcycleColor, Motorcycle, MotorcycleColor, MotorcyclePayload } from '@/lib/catalog-types';
import { uploadFiles } from '@/lib/admin-upload';
import { colorErrors, colorKey } from '@/lib/motorcycle-colors';
import { getMotorcycleDisplayImage } from '@/lib/motorcycle-image';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button, ButtonLink } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, Card, Checkbox, EmptyState, Field, PageHeader, PageLoader, formatVnd } from '@/components/admin/kit';
import { readError, useConfirm, useToast } from '@/components/admin/feedback';
import { cn } from '@/lib/utils';

type Kind = 'new' | 'old';
type ColorVariant = { key: string; hex_code: string; color_name: string; price: string; original_price: string; image: string; battery_option: string };
type StockStatus = 'available' | 'sold';

const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif';
const routes: Record<Kind, { list: string; api: string; label: string }> = {
  new: { list: '/admin/new-motorcycles', api: '/admin/new-motorcycles', label: 'xe mới' },
  old: { list: '/admin/old-motorcycles', api: '/admin/old-motorcycles', label: 'xe cũ' },
};

let keySeed = 0;
const newKey = () => `c${++keySeed}`;

export function MotorcycleForm({ kind, id }: { kind: Kind; id?: string }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const r = routes[kind];
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const [baseModels, setBaseModels] = useState<BaseMotorcycle[]>([]);
  const [baseModelsError, setBaseModelsError] = useState('');
  const [name, setName] = useState('');
  const [baseModelId, setBaseModelId] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [description, setDescription] = useState('');
  const [stockStatus, setStockStatus] = useState<StockStatus>('available');
  const [featured, setFeatured] = useState(false);
  // new
  const [colors, setColors] = useState<ColorVariant[]>([]);
  // old
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [color, setColor] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [odo, setOdo] = useState('');
  const [condition, setCondition] = useState('');
  const [images, setImages] = useState<string[]>([]);

  const initialImages = useRef<Set<string>>(new Set());
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch('/base-motorcycles')
      .then(async (res) => {
        if (!res.ok) throw new Error('Không thể tải danh sách dòng xe và màu. Vui lòng tải lại trang.');
        const models = await res.json() as BaseMotorcycle[];
        if (active) setBaseModels(models);
      })
      .catch((cause) => { if (active) setBaseModelsError(cause instanceof Error ? cause.message : 'Không thể tải dòng xe.'); });

    if (id) {
      adminFetch(`${r.api}/${id}`)
        .then(async (res) => {
          if (!res.ok) throw new Error(res.status === 404 ? 'Không tìm thấy xe này.' : await readError(res, 'Không thể tải dữ liệu xe.'));
          const data = await res.json() as Motorcycle;
          if (!active) return;
          setName(data.name || '');
          setBaseModelId(data.base_motorcycle_id ? String(data.base_motorcycle_id) : '');
          setYear(data.year ? String(data.year) : '');
          setDescription(data.description || '');
          setStockStatus(data.stock_status === 'sold' ? 'sold' : 'available');
          setFeatured(Boolean(data.is_featured));
          setPrice(data.price != null ? String(data.price) : '');
          setOriginalPrice(data.original_price ? String(data.original_price) : '');
          setColor(data.color || '');
          setLicensePlate(data.license_plate || '');
          setOdo(data.odo != null ? String(data.odo) : '');
          setCondition(data.condition_status || '');
          setImages(data.images ?? []);
          initialImages.current = new Set(data.images ?? []);
          setColors((data.colors ?? []).map((c: MotorcycleColor) => ({
            key: newKey(),
            hex_code: c.hex_code,
            color_name: c.color_name,
            price: c.price != null ? String(c.price) : '',
            original_price: c.original_price ? String(c.original_price) : '',
            image: c.image || '',
            battery_option: c.battery_option || '',
          })));
        })
        .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Không thể tải dữ liệu xe.'); })
        .finally(() => { if (active) setLoading(false); });
    }
    return () => { active = false; };
  }, [id, r.api]);

  /* ---------------- colors ---------------- */
  const addColor = () => setColors((list) => [...list, { key: newKey(), hex_code: '#1f2937', color_name: '', price: list[list.length - 1]?.price ?? '', original_price: '', image: '', battery_option: selectedBase?.battery_type || '' }]);
  const updateColor = (key: string, patch: Partial<ColorVariant>) => setColors((list) => list.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  const removeColor = (key: string) => setColors((list) => list.filter((c) => c.key !== key));
  const selectedBase = baseModels.find((model) => String(model.id) === baseModelId);
  const availableColors = (selectedBase?.colors ?? []).filter((item) => item.is_active);
  const addBaseColor = (item: BaseMotorcycleColor) => setColors((list) => {
    if (list.some((color) => colorKey(color.color_name) === colorKey(item.color_name))) return list;
    return [...list, { key: newKey(), color_name: item.color_name, hex_code: item.hex_code, image: item.image ?? '', price: '', original_price: '', battery_option: selectedBase?.battery_type || '' }];
  });
  const changeBaseModel = async (nextId: string) => {
    if (nextId === baseModelId) return;
    if ((kind === 'new' && colors.length > 0) || (kind === 'old' && color.trim())) {
      const ok = await confirm({
        title: 'Đổi dòng xe?', tone: 'primary', confirmLabel: 'Đổi dòng xe',
        description: kind === 'new'
          ? 'Danh sách màu đang nhập sẽ được bỏ để chọn màu của dòng xe mới. Giá và ảnh theo màu chưa lưu cũng sẽ bị bỏ.'
          : 'Màu đang nhập sẽ được bỏ để chọn màu của dòng xe mới.',
      });
      if (!ok) return;
      setColors([]);
      setColor('');
    }
    setBaseModelId(nextId);
  };

  const uploadColorImage = async (key: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const [url] = await uploadFiles([file]);
      updateColor(key, { image: url });
    } catch (uploadError) {
      toast.error('Tải ảnh thất bại', uploadError instanceof Error ? uploadError.message : undefined);
    } finally {
      setUploading(false);
    }
  };

  /* ---------------- gallery (old) ---------------- */
  const uploadGallery = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = await uploadFiles(files);
      setImages((list) => [...list, ...urls]);
    } catch (uploadError) {
      toast.error('Tải ảnh thất bại', uploadError instanceof Error ? uploadError.message : undefined);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const url = images[index];
    setImages((list) => list.filter((_, i) => i !== index));
    // Only purge files uploaded in this session; saved images stay until the change is saved.
    if (!initialImages.current.has(url)) {
      void adminFetch('/upload', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) }).catch(() => {});
    }
  };

  const makeCover = (index: number) => setImages((list) => [list[index], ...list.filter((_, i) => i !== index)]);

  const startReplace = (index: number) => { setReplaceIndex(index); replaceInputRef.current?.click(); };
  const replaceImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || replaceIndex === null) return;
    const oldUrl = images[replaceIndex].split('?')[0];
    const body = new FormData();
    body.append('file', file);
    body.append('oldUrl', oldUrl);
    setUploading(true);
    try {
      const res = await adminFetch('/upload', { method: 'PUT', body });
      if (!res.ok) throw new Error(await readError(res, 'Không thể thay ảnh.'));
      const index = replaceIndex;
      setImages((list) => list.map((url, i) => (i === index ? `${oldUrl}?t=${Date.now()}` : url)));
    } catch (replaceError) {
      toast.error('Thay ảnh thất bại', replaceError instanceof Error ? replaceError.message : undefined);
    } finally {
      setUploading(false);
      setReplaceIndex(null);
    }
  };

  /* ---------------- save ---------------- */
  const validate = () => {
    if (!baseModelId) return 'Hãy chọn dòng xe gốc.';
    if (kind === 'new') {
      if (colors.length === 0) return 'Xe mới cần ít nhất một màu kèm giá.';
      if (colorErrors(colors).some(Boolean)) return 'Kiểm tra lại tên và mã màu; mỗi màu chỉ được chọn một lần.';
      if (colors.some((c) => !Number.isSafeInteger(Number(c.price)) || Number(c.price) <= 0 || Number(c.price) > 999_999_999_999)) return 'Giá bán mỗi màu phải là số nguyên từ 1 đến 999.999.999.999 đồng.';
      if (colors.some((c) => c.original_price !== '' && (!Number.isSafeInteger(Number(c.original_price)) || Number(c.original_price) <= Number(c.price)))) return 'Giá gốc phải lớn hơn giá bán của cùng màu.';
    }
    if (!getMotorcycleDisplayImage([...images, ...colors.map((c) => c.image)])) {
      return kind === 'new' ? 'Thêm ảnh cho ít nhất một màu xe trước khi lưu.' : 'Thêm ít nhất một ảnh thật của xe trước khi lưu.';
    }
    return '';
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || uploading) return;
    const problem = validate();
    if (problem) { setError(problem); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setError('');

    const payload: MotorcyclePayload = {
      name: name.trim(),
      base_motorcycle_id: Number(baseModelId),
      type: kind,
      year: Number(year),
      description,
      images,
      color: '',
      price: 0,
      stock_status: stockStatus,
      is_featured: featured,
    };

    if (kind === 'new') {
      const variants: MotorcycleColor[] = colors.map((c) => ({
        hex_code: c.hex_code,
        color_name: c.color_name.trim(),
        price: Number(c.price),
        original_price: c.original_price ? Number(c.original_price) : undefined,
        image: c.image || undefined,
        battery_option: c.battery_option.trim() || undefined,
      }));
      payload.colors = variants;
      payload.color = 'Nhiều màu';
      payload.price = Math.min(...variants.map((c) => Number(c.price)));
      const cheapest = variants.reduce((a, b) => Number(a.price) <= Number(b.price) ? a : b);
      payload.original_price = cheapest.original_price != null ? Number(cheapest.original_price) : undefined;
    } else {
      payload.price = Number(price);
      if (originalPrice) payload.original_price = Number(originalPrice);
      payload.color = color.trim();
      if (licensePlate) payload.license_plate = licensePlate.trim();
      if (odo) payload.odo = Number(odo);
      if (condition) payload.condition_status = condition.trim();
    }

    setSaving(true);
    try {
      const res = await adminFetch(isEdit ? `${r.api}/${id}` : r.api, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await readError(res, 'Không thể lưu xe.'));
      toast.success(isEdit ? 'Đã lưu thay đổi' : `Đã thêm ${r.label}`, payload.name);
      router.push(r.list);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Không thể lưu xe.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Đang tải dữ liệu xe…" />;

  const title = isEdit ? name || 'Chỉnh sửa xe' : kind === 'new' ? 'Thêm xe mới' : 'Thêm xe cũ';
  const colorPrices = colors.map((c) => Number(c.price)).filter((v) => v > 0);
  const priceFrom = kind === 'new' && colorPrices.length ? Math.min(...colorPrices) : Number(price);
  const imageCount = images.length + colors.filter((c) => c.image).length;
  const validationErrors = colorErrors(colors);

  return (
    <form onSubmit={submit} noValidate={false}>
      <PageHeader
        title={title}
        backHref={r.list}
        backLabel={kind === 'new' ? 'Xe mới' : 'Xe cũ'}
        meta={isEdit ? <Badge variant={stockStatus === 'available' ? 'success' : 'neutral'} dot>{stockStatus === 'available' ? 'Còn hàng' : kind === 'old' ? 'Đã bán' : 'Hết hàng'}</Badge> : undefined}
        actions={
          <span className="hidden gap-2 sm:flex">
            <ButtonLink href={r.list} variant="secondary">Hủy</ButtonLink>
            <Button type="submit" variant="primary" isLoading={saving} disabled={uploading}>
              {!saving && <Save size={16} />} {isEdit ? 'Lưu thay đổi' : 'Lưu xe'}
            </Button>
          </span>
        }
      />

      {error && <Alert className="mb-6" onDismiss={() => setError('')}>{error}</Alert>}
      {baseModelsError && <Alert className="mb-6">{baseModelsError}</Alert>}

      <fieldset disabled={saving || uploading}>
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Thông tin chung">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Tên hiển thị" htmlFor="m-name" required className="sm:col-span-2" hint="Tên xe khách nhìn thấy trên website.">
                <Input id="m-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: VinFast Feliz S 2025" />
              </Field>
              <Field label="Dòng xe gốc" htmlFor="m-base" required hint="Thông số kỹ thuật lấy theo dòng xe này.">
                <Select
                  id="m-base"
                  required
                  placeholder="Chọn dòng xe…"
                  value={baseModelId}
                  onChange={(value) => void changeBaseModel(value)}
                  disabled={saving || uploading}
                  options={baseModels.map((bm) => ({ label: bm.name, value: String(bm.id), description: bm.segment || undefined }))}
                  emptyText="Chưa có dòng xe — tạo ở mục Dòng xe"
                />
              </Field>
              <Field label="Đời xe (năm)" htmlFor="m-year" required>
                <Input id="m-year" type="number" required min={2000} max={2100} value={year} onChange={(e) => setYear(e.target.value)} placeholder="2025" />
              </Field>
              {kind === 'old' && (
                <Field label="Màu sắc" htmlFor="m-color" required className="sm:col-span-2">
                  <Input id="m-color" required list="m-base-colors" value={color} onChange={(e) => setColor(e.target.value)} placeholder="VD: Đen nhám" />
                  <datalist id="m-base-colors">{availableColors.map((item) => <option key={item.id} value={item.color_name} />)}</datalist>
                </Field>
              )}
              <Field label="Mô tả" htmlFor="m-desc" className="sm:col-span-2">
                <Textarea id="m-desc" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={kind === 'old' ? 'Lịch sử sử dụng, bảo dưỡng, phụ kiện đi kèm…' : 'Điểm nổi bật, ưu đãi, quà tặng kèm…'} />
              </Field>
            </div>
          </Card>

          {kind === 'new' ? (
            <Card
              title="Màu sắc & giá"
              description="Giá bán kèm pin cho từng màu. Giá khuyến mãi nhập trực tiếp, hệ thống không tự tính."
              actions={<Button size="sm" variant="secondary" onClick={addColor}><Plus size={15} /> Thêm màu</Button>}
            >
              {baseModelId && <div className="mb-5 rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">Màu của {selectedBase?.name ?? 'dòng xe'}</p>
                {availableColors.length ? <div className="mt-3 flex flex-wrap gap-2">
                  {availableColors.map((item) => {
                    const added = colors.some((color) => colorKey(color.color_name) === colorKey(item.color_name));
                    return <Button key={item.id} size="sm" variant={added ? 'ghost' : 'secondary'} disabled={added} onClick={() => addBaseColor(item)}>
                      <span className="size-4 rounded-full border border-slate-300" style={{ backgroundColor: item.hex_code }} />
                      {item.color_name}{added ? ' · Đã chọn' : ' +'}
                    </Button>;
                  })}
                </div> : <p className="mt-2 text-sm text-slate-500">Chưa có màu chuẩn. Thêm ở mục Dòng xe hoặc nhập màu riêng bên dưới.</p>}
                <p className="mt-2 text-xs text-slate-500">Chọn các màu cửa hàng đăng bán, sau đó nhập giá cho từng màu.</p>
              </div>}
              {colors.length === 0 ? (
                <EmptyState icon={Palette} title="Chưa có màu nào" description="Mỗi màu có giá và ảnh riêng. Xe mới cần ít nhất một màu." action={<Button size="sm" variant="primary" onClick={addColor}><Plus size={15} /> Thêm màu đầu tiên</Button>} />
              ) : (
                <ul className="space-y-3">
                  {colors.map((c, index) => (
                    <li key={c.key} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex gap-4">
                        <ColorImage image={c.image} disabled={uploading} onUpload={(e) => void uploadColorImage(c.key, e)} onClear={() => updateColor(c.key, { image: '' })} />
                        <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                          <Field label="Tên màu" htmlFor={`c-name-${c.key}`} required error={validationErrors[index]}>
                            <div className="flex gap-2">
                              <label className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-slate-200 shadow-sm" title="Chọn mã màu">
                                <span className="absolute inset-1 rounded-md" style={{ backgroundColor: c.hex_code }} />
                                <input type="color" value={c.hex_code} onChange={(e) => updateColor(c.key, { hex_code: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" aria-label={`Mã màu ${index + 1}`} />
                              </label>
                              <Input id={`c-name-${c.key}`} required maxLength={100} value={c.color_name} onChange={(e) => updateColor(c.key, { color_name: e.target.value })} placeholder="Đỏ đô" aria-invalid={Boolean(validationErrors[index])} />
                            </div>
                          </Field>
                          <Field label="Giá bán (₫)" htmlFor={`c-price-${c.key}`} required>
                            <Input id={`c-price-${c.key}`} type="number" min={1} max={999_999_999_999} step={1} required value={c.price} onChange={(e) => updateColor(c.key, { price: e.target.value })} placeholder="25000000" />
                          </Field>
                          <Field label="Giá gốc (₫)" htmlFor={`c-orig-${c.key}`}>
                            <Input id={`c-orig-${c.key}`} type="number" min={1} max={999_999_999_999} step={1} value={c.original_price} onChange={(e) => updateColor(c.key, { original_price: e.target.value })} placeholder="Không giảm" />
                          </Field>
                          <Field label="Tùy chọn pin" htmlFor={`c-battery-${c.key}`}>
                            <Input id={`c-battery-${c.key}`} maxLength={100} value={c.battery_option} onChange={(e) => updateColor(c.key, { battery_option: e.target.value })} placeholder="Ví dụ: Pin LFP" />
                          </Field>
                          <div className="flex items-end">
                            <Button variant="danger-soft" size="icon" onClick={() => removeColor(c.key)} aria-label={`Xóa màu ${c.color_name || index + 1}`} title="Xóa màu"><Trash2 size={16} /></Button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ) : (
            <>
              <Card title="Giá bán">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Giá bán (₫)" htmlFor="m-price" required hint="Giá khách nhìn thấy. Nếu đang khuyến mãi, nhập giá sau giảm.">
                    <Input id="m-price" type="number" min={0} required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="25000000" />
                  </Field>
                  <Field label="Giá gốc (₫)" htmlFor="m-orig" hint="Để trống nếu không khuyến mãi.">
                    <Input id="m-orig" type="number" min={0} value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="30000000" />
                  </Field>
                </div>
              </Card>

              <Card title="Tình trạng xe">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Biển số" htmlFor="m-plate">
                    <Input id="m-plate" value={licensePlate} onChange={(e) => setLicensePlate(e.target.value)} placeholder="VD: 37A1-123.45" />
                  </Field>
                  <Field label="Số km đã đi" htmlFor="m-odo">
                    <Input id="m-odo" type="number" min={0} value={odo} onChange={(e) => setOdo(e.target.value)} placeholder="15000" />
                  </Field>
                  <Field label="Đánh giá tình trạng" htmlFor="m-cond" className="sm:col-span-2">
                    <Input id="m-cond" value={condition} onChange={(e) => setCondition(e.target.value)} placeholder="VD: Xe đẹp, máy nguyên zin, pin còn 90%" />
                  </Field>
                </div>
              </Card>

              <Card title="Hình ảnh" description="Ảnh đầu tiên là ảnh đại diện. JPG, PNG, WebP · tối đa 5 MB/ảnh.">
                <input ref={replaceInputRef} type="file" accept={ACCEPT} className="hidden" onChange={(e) => void replaceImage(e)} />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {images.map((url, index) => (
                    <div key={`${url}-${index}`} className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Ảnh xe ${index + 1}`} className="size-full object-cover" />
                      {index === 0 && <span className="absolute left-2 top-2 rounded bg-slate-900/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">Ảnh bìa</span>}
                      <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-slate-950/70 to-transparent p-2 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                        {index > 0 && <button type="button" onClick={() => makeCover(index)} className="rounded-md bg-white/90 px-2 py-1 text-xs font-semibold text-slate-800 hover:bg-white">Đặt làm bìa</button>}
                        <button type="button" onClick={() => startReplace(index)} title="Thay ảnh" aria-label={`Thay ảnh ${index + 1}`} className="rounded-md bg-white/90 p-1.5 text-slate-700 hover:bg-white"><RefreshCw size={13} /></button>
                        <button type="button" onClick={() => removeImage(index)} title="Xóa ảnh" aria-label={`Xóa ảnh ${index + 1}`} className="rounded-md bg-white/90 p-1.5 text-red-600 hover:bg-white"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                  <label className={cn('flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-200 text-center text-xs font-medium text-slate-500 transition hover:border-vf-blue hover:bg-blue-50/40 hover:text-vf-blue', uploading && 'pointer-events-none opacity-60')}>
                    {uploading ? <span className="size-5 animate-spin rounded-full border-2 border-slate-200 border-t-vf-blue" /> : <ImagePlus size={20} />}
                    {uploading ? 'Đang tải…' : 'Thêm ảnh'}
                    <input type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => void uploadGallery(e)} disabled={uploading} />
                  </label>
                </div>
              </Card>
            </>
          )}
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          <Card title="Hiển thị">
            <div className="space-y-5">
              <Field label="Tình trạng kho" htmlFor="m-stock">
                <Select<StockStatus>
                  id="m-stock"
                  value={stockStatus}
                  onChange={setStockStatus}
                  options={[
                    { value: 'available', label: 'Còn hàng' },
                    { value: 'sold', label: kind === 'old' ? 'Đã bán' : 'Hết hàng' },
                  ]}
                />
              </Field>
              <Checkbox checked={featured} onChange={setFeatured} label="Xe nổi bật" description="Ưu tiên hiển thị ở trang chủ." />
            </div>
          </Card>

          <Card title="Tóm tắt">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-slate-500">{kind === 'new' ? 'Giá từ' : 'Giá bán'}</dt><dd className="font-semibold tabular-nums text-slate-900">{Number.isFinite(priceFrom) && priceFrom > 0 ? formatVnd(priceFrom) : '—'}</dd></div>
              {kind === 'new' && <div className="flex justify-between gap-3"><dt className="text-slate-500">Số màu</dt><dd className="font-medium text-slate-900">{colors.length}</dd></div>}
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Ảnh</dt><dd className="font-medium text-slate-900">{imageCount}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Dòng xe</dt><dd className="truncate text-right font-medium text-slate-900">{baseModels.find((b) => String(b.id) === baseModelId)?.name ?? '—'}</dd></div>
            </dl>
          </Card>
        </div>
      </div>

      </fieldset>
      {/* Mobile save bar */}
      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex gap-2 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:hidden">
        <ButtonLink href={r.list} variant="secondary" className="flex-1">Hủy</ButtonLink>
        <Button type="submit" variant="primary" className="flex-1" isLoading={saving} disabled={uploading}>{isEdit ? 'Lưu thay đổi' : 'Lưu xe'}</Button>
      </div>
    </form>
  );
}

function ColorImage({ image, disabled, onUpload, onClear }: { image: string; disabled: boolean; onUpload: (e: ChangeEvent<HTMLInputElement>) => void; onClear: () => void }) {
  if (image) {
    return (
      <div className="w-20 shrink-0">
        <div className="size-20 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="size-full object-contain p-1" />
        </div>
        <div className="mt-1 flex flex-col items-center text-xs font-semibold text-slate-600">
          <label className="cursor-pointer rounded px-1 py-1 focus-within:ring-2 focus-within:ring-blue-300">Thay ảnh<input type="file" accept={ACCEPT} className="sr-only" onChange={onUpload} disabled={disabled} /></label>
          <button type="button" onClick={onClear} disabled={disabled} className="rounded px-1 py-1 text-red-600">Bỏ ảnh</button>
        </div>
      </div>
    );
  }
  return (
    <label className={cn('flex size-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-200 text-[11px] font-medium text-slate-400 transition hover:border-vf-blue hover:text-vf-blue', disabled && 'pointer-events-none opacity-60')}>
      <Bike size={18} />
      Ảnh màu
      <input type="file" accept={ACCEPT} className="sr-only" onChange={onUpload} disabled={disabled} />
    </label>
  );
}
