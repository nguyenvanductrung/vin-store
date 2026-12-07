"use client";

import { type ChangeEvent, useState } from 'react';
import type { BaseMotorcycleColor } from '@/lib/catalog-types';
import { uploadFiles } from '@/lib/admin-upload';
import { colorErrors } from '@/lib/motorcycle-colors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, Checkbox, Field } from './kit';

export type BaseColorDraft = {
  key: string; id?: number; color_name: string; hex_code: string; image: string; is_active: boolean;
};

export const draftColors = (colors: BaseMotorcycleColor[] = []): BaseColorDraft[] => colors.map((color) => ({
  key: String(color.id), id: color.id, color_name: color.color_name,
  hex_code: color.hex_code, image: color.image ?? '', is_active: color.is_active,
}));

export function BaseModelColorsEditor({ colors, onChange, uploading, onUploadingChange }: {
  colors: BaseColorDraft[]; onChange: (colors: BaseColorDraft[]) => void;
  uploading: boolean; onUploadingChange: (value: boolean) => void;
}) {
  const [error, setError] = useState('');
  const errors = colorErrors(colors);
  const update = (key: string, patch: Partial<BaseColorDraft>) => onChange(colors.map((color) => color.key === key ? { ...color, ...patch } : color));
  const move = (index: number, delta: number) => {
    const next = [...colors];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    onChange(next);
  };
  const upload = async (key: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    onUploadingChange(true);
    try { const [image] = await uploadFiles([file]); update(key, { image }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể tải ảnh.'); }
    finally { onUploadingChange(false); }
  };

  return <fieldset className="space-y-4" disabled={uploading}>
    <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">Màu của dòng xe</legend>
    <p className="text-sm text-slate-500">Khai báo tên, màu minh họa và ảnh để dùng lại khi đăng xe. Giá bán được nhập riêng ở từng xe.</p>
    {error && <Alert>{error}</Alert>}
    {colors.length === 0 && <p className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-500">Chưa có màu. Bạn có thể lưu dòng xe và bổ sung màu sau.</p>}
    <ol className="space-y-3">
      {colors.map((color, index) => <li key={color.key} className={`space-y-3 rounded-xl border p-4 ${color.is_active ? 'border-slate-200' : 'border-slate-200 bg-slate-50'}`}>
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <Field label={`Tên màu ${index + 1}`} htmlFor={`bm-color-${color.key}`} required error={errors[index]}>
            <Input id={`bm-color-${color.key}`} required maxLength={100} value={color.color_name} onChange={(event) => update(color.key, { color_name: event.target.value })} placeholder="VD: Trắng Ngọc Trai" aria-invalid={Boolean(errors[index])} />
          </Field>
          <Field label="Mã màu" htmlFor={`bm-hex-${color.key}`}>
            <div className="flex items-center gap-2">
              <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(color.hex_code) ? color.hex_code : '#000000'} onChange={(event) => update(color.key, { hex_code: event.target.value })} aria-label={`Chọn mã màu ${index + 1}`} className="h-10 w-10 shrink-0 cursor-pointer rounded border border-slate-200" />
              <Input id={`bm-hex-${color.key}`} value={color.hex_code} onChange={(event) => update(color.key, { hex_code: event.target.value })} maxLength={7} required pattern="#[0-9a-fA-F]{6}" />
            </div>
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {color.image && <div className="size-20 rounded-lg border border-slate-200 bg-white p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={color.image} alt={`Xe màu ${color.color_name || index + 1}`} className="size-full object-contain" />
          </div>}
          <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 focus-within:ring-2 focus-within:ring-blue-300">
            {uploading ? 'Đang tải ảnh…' : color.image ? 'Thay ảnh' : 'Tải ảnh đúng màu'}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(event) => void upload(color.key, event)} />
          </label>
          {color.image && <Button size="sm" variant="ghost" onClick={() => update(color.key, { image: '' })}>Bỏ ảnh</Button>}
          {!color.image && <span className="text-xs text-slate-500">Có thể bổ sung ảnh sau · Tối đa 5 MB</span>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Checkbox checked={color.is_active} onChange={(is_active) => update(color.key, { is_active })} label={color.is_active ? 'Cho phép chọn khi đăng xe' : 'Đã ngừng sử dụng'} />
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Đưa màu ${index + 1} lên`}>↑ Lên</Button>
            <Button size="sm" variant="ghost" disabled={index === colors.length - 1} onClick={() => move(index, 1)} aria-label={`Đưa màu ${index + 1} xuống`}>↓ Xuống</Button>
            {!color.id && <Button size="sm" variant="danger-soft" onClick={() => onChange(colors.filter((item) => item.key !== color.key))}>Xóa</Button>}
          </div>
        </div>
      </li>)}
    </ol>
    <Button variant="secondary" size="sm" disabled={colors.length >= 100} onClick={() => onChange([...colors, { key: crypto.randomUUID(), color_name: '', hex_code: '#1f2937', image: '', is_active: true }])}>+ Thêm màu</Button>
    {colors.some((color) => color.id) && <p className="text-xs text-slate-500">Ngừng sử dụng màu sẽ ẩn khỏi danh sách chọn mới. Các xe đã đăng giữ nguyên thông tin.</p>}
  </fieldset>;
}
