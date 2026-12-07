"use client";

import { useState, type ChangeEvent } from 'react';
import { ImagePlus, Trash2 } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

type Props = {
  images: string[];
  onChange: (images: string[]) => void;
  onUploadingChange: (uploading: boolean) => void;
};

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function AccessoryImagePicker({ images, onChange, onUploadingChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;
    if (files.length > 10) { setError('Chỉ tải tối đa 10 ảnh mỗi lần.'); return; }
    if (files.some((file) => !allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setError('Chọn ảnh JPG, PNG, WebP hoặc GIF, tối đa 5 MB mỗi ảnh.');
      return;
    }

    setError('');
    setUploading(true);
    onUploadingChange(true);
    try {
      const body = new FormData();
      files.forEach((file) => body.append('files', file));
      const response = await adminFetch('/upload', { method: 'POST', body });
      if (!response.ok) throw new Error('Không thể tải ảnh lên. Vui lòng thử lại.');
      const result = await response.json() as { urls?: string[] };
      if (!Array.isArray(result.urls) || result.urls.length !== files.length) throw new Error('Máy chủ không trả đủ ảnh đã tải lên.');
      onChange([...images, ...result.urls]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Không thể tải ảnh lên.');
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {images.map((url, index) => (
          <div key={`${url}-${index}`} className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Ảnh phụ kiện ${index + 1}`} className="size-full object-contain p-1.5" />
            {index === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">Bìa</span>}
            <button
              type="button"
              onClick={() => onChange(images.filter((_, i) => i !== index))}
              disabled={uploading}
              aria-label={`Bỏ ảnh ${index + 1}`}
              className="absolute right-1.5 top-1.5 rounded-md bg-white/95 p-1 text-red-600 opacity-0 shadow-sm transition group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-40"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        <label className={cn('flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-200 text-center text-xs font-medium text-slate-500 transition hover:border-vf-blue hover:bg-blue-50/40 hover:text-vf-blue', uploading && 'pointer-events-none opacity-60')}>
          {uploading ? <span className="size-5 animate-spin rounded-full border-2 border-slate-200 border-t-vf-blue" /> : <ImagePlus size={20} />}
          {uploading ? 'Đang tải…' : 'Thêm ảnh'}
          <input type="file" accept={allowedTypes.join(',')} multiple onChange={upload} disabled={uploading} className="sr-only" />
        </label>
      </div>
      <p className="mt-2 text-xs text-slate-500">JPG, PNG, WebP, GIF · tối đa 5 MB/ảnh · ảnh đầu tiên là ảnh bìa.</p>
      {error && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
