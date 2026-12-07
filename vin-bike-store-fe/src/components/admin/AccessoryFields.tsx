"use client";

import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { AccessoryImagePicker } from '@/components/admin/AccessoryImagePicker';
import { Checkbox, Field } from '@/components/admin/kit';

export type AccessoryValues = {
  name: string;
  category: string;
  price: string;
  quantity: string;
  description: string;
  is_active: boolean;
  images: string[];
};

export const emptyAccessory: AccessoryValues = { name: '', category: 'Sạc', price: '', quantity: '', description: '', is_active: true, images: [] };

export const accessoryCategories = [
  { value: 'Sạc', label: 'Sạc điện' },
  { value: 'Pin', label: 'Pin LFP' },
  { value: 'Thảm xe', label: 'Thảm lót sàn' },
  { value: 'Khác', label: 'Khác' },
];

export function accessoryPayload(values: AccessoryValues) {
  return { ...values, name: values.name.trim(), price: Number(values.price), quantity: Number(values.quantity) };
}

export function AccessoryFields({ values, onChange, onUploadingChange, idPrefix = 'acc' }: {
  values: AccessoryValues;
  onChange: (patch: Partial<AccessoryValues>) => void;
  onUploadingChange: (uploading: boolean) => void;
  idPrefix?: string;
}) {
  const categoryOptions = accessoryCategories.some((c) => c.value === values.category) || !values.category
    ? accessoryCategories
    : [...accessoryCategories, { value: values.category, label: values.category }];

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Tên phụ kiện" htmlFor={`${idPrefix}-name`} required className="sm:col-span-2">
        <Input id={`${idPrefix}-name`} required value={values.name} onChange={(e) => onChange({ name: e.target.value })} placeholder="VD: Sạc tiêu chuẩn 400W" />
      </Field>
      <Field label="Danh mục" htmlFor={`${idPrefix}-category`} required>
        <Select id={`${idPrefix}-category`} name="category" value={values.category} onChange={(category) => onChange({ category })} options={categoryOptions} />
      </Field>
      <Field label="Giá bán (₫)" htmlFor={`${idPrefix}-price`} required>
        <Input id={`${idPrefix}-price`} type="number" min={0} required value={values.price} onChange={(e) => onChange({ price: e.target.value })} placeholder="1500000" />
      </Field>
      <Field label="Số lượng tồn kho" htmlFor={`${idPrefix}-qty`} required hint="Nhập 0 nếu tạm hết hàng.">
        <Input id={`${idPrefix}-qty`} type="number" min={0} required value={values.quantity} onChange={(e) => onChange({ quantity: e.target.value })} placeholder="20" />
      </Field>
      <div className="flex items-center sm:pt-6">
        <Checkbox checked={values.is_active} onChange={(is_active) => onChange({ is_active })} label="Hiển thị trên website" description="Bỏ chọn để ẩn tạm thời." />
      </div>
      <Field label="Mô tả" htmlFor={`${idPrefix}-desc`} className="sm:col-span-2">
        <Textarea id={`${idPrefix}-desc`} rows={3} value={values.description} onChange={(e) => onChange({ description: e.target.value })} placeholder="Công suất, xe tương thích, bảo hành…" />
      </Field>
      <Field label="Hình ảnh" className="sm:col-span-2">
        <AccessoryImagePicker images={values.images} onChange={(images) => onChange({ images })} onUploadingChange={onUploadingChange} />
      </Field>
    </div>
  );
}
