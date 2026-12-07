import { adminFetch } from './api';
import { readError } from '@/components/admin/feedback';

export async function uploadFiles(files: File[]) {
  if (files.some((file) => !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
    throw new Error('Chọn ảnh JPG, PNG, WebP hoặc GIF, tối đa 5 MB/ảnh.');
  }
  const body = new FormData();
  files.forEach((file) => body.append('files', file));
  const response = await adminFetch('/upload', { method: 'POST', body });
  if (!response.ok) throw new Error(await readError(response, 'Không thể tải ảnh lên.'));
  const data = await response.json() as { urls?: string[] };
  if (!data.urls?.length) throw new Error('Máy chủ không trả về ảnh đã tải.');
  return data.urls;
}
