"use client";

import { type ChangeEvent, type FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, ImagePlus, Save, Trash2 } from '@/components/icons';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { adminFetch } from '@/lib/admin-api';
import { siteUrl, type Article, type ArticleStatus } from '@/lib/articles';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, Card, Checkbox, Field, PageHeader } from '@/components/admin/kit';
import { readError, useToast } from '@/components/admin/feedback';
import { articleStatus } from '@/lib/admin-labels';
import { cn } from '@/lib/utils';

type Values = {
  title: string; excerpt: string; content: string; thumbnail: string; thumbnailAlt: string; category: string; tags: string; author: string;
  status: ArticleStatus; featured: boolean; seoTitle: string; seoDescription: string; canonicalUrl: string;
};

const empty: Values = {
  title: '', excerpt: '', content: '', thumbnail: '', thumbnailAlt: '', category: 'Tin tức', tags: '', author: 'Xe Điện Phương Anh', status: 'DRAFT', featured: false, seoTitle: '', seoDescription: '', canonicalUrl: '',
};

const fromArticle = (article?: Article): Values => article ? {
  title: article.title, excerpt: article.excerpt, content: article.content, thumbnail: article.thumbnail || '', thumbnailAlt: article.thumbnailAlt || '',
  category: article.category, tags: article.tags.join(', '), author: article.author, status: article.status, featured: article.featured,
  seoTitle: article.seoTitle || '', seoDescription: article.seoDescription || '', canonicalUrl: article.canonicalUrl || '',
} : empty;

function Counter({ value, max }: { value: number; max: number }) {
  return <span className={cn('tabular-nums', value > max ? 'font-semibold text-red-600' : value > max * 0.9 ? 'text-amber-600' : 'text-slate-400')}>{value}/{max}</span>;
}

export function ArticleForm({ article }: { article?: Article }) {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState<Values>(() => fromArticle(article));
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');
  const words = useMemo(() => values.content.trim().split(/\s+/).filter(Boolean).length, [values.content]);
  const readingTime = Math.max(1, Math.ceil(words / 220));
  const update = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));

  const uploadImage = async (file: File) => {
    const body = new FormData();
    body.append('files', file);
    const response = await adminFetch('/upload', { method: 'POST', body });
    if (!response.ok) throw new Error('Không thể tải ảnh lên');
    const data = await response.json();
    const url = data.urls?.[0];
    if (!url) throw new Error('Máy chủ không trả về URL ảnh');
    return url as string;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!values.content.trim()) { setError('Hãy thêm nội dung bài viết trước khi lưu.'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setSaving(true);
    setError('');
    try {
      const response = await adminFetch(article ? `/articles/${article.id}` : '/articles', {
        method: article ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          thumbnail: values.thumbnail || undefined,
          canonicalUrl: values.canonicalUrl || undefined,
          tags: values.tags.split(',').map((item) => item.trim()).filter(Boolean),
        }),
      });
      if (!response.ok) throw new Error(await readError(response, 'Không thể lưu bài viết'));
      toast.success(article ? 'Đã lưu bài viết' : 'Đã tạo bài viết', values.title);
      router.push('/admin/articles');
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Không thể lưu bài viết');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const uploadCover = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadImage(file);
      update('thumbnail', url);
      if (!values.thumbnailAlt) update('thumbnailAlt', values.title || file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
    } catch (reason) {
      toast.error('Tải ảnh thất bại', reason instanceof Error ? reason.message : undefined);
    } finally {
      setUploadingCover(false);
    }
  };

  const uploadInlineImage = async (file: File) => {
    try {
      return await uploadImage(file);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Không thể tải ảnh lên';
      toast.error('Tải ảnh thất bại', message);
      throw new Error(message);
    }
  };

  const status = articleStatus[values.status];
  const seoTitle = values.seoTitle || values.title || 'Tiêu đề bài viết';
  const seoDesc = values.seoDescription || values.excerpt || 'Mô tả ngắn sẽ hiển thị dưới tiêu đề trên Google.';
  const saveLabel = article ? 'Lưu thay đổi' : values.status === 'PUBLISHED' ? 'Xuất bản' : 'Lưu bản nháp';

  return (
    <form onSubmit={submit}>
      <PageHeader
        title={article ? 'Chỉnh sửa bài viết' : 'Viết bài mới'}
        backHref="/admin/articles"
        backLabel="Tin tức & Blog"
        meta={<Badge variant={status.tone} dot>{status.label}</Badge>}
        actions={
          <>
            <ButtonLink href="/admin/articles" variant="secondary">Hủy</ButtonLink>
            <Button type="submit" variant="primary" isLoading={saving} disabled={uploadingCover}>{!saving && <Save size={16} />} {saveLabel}</Button>
          </>
        }
      />

      {error && <Alert className="mb-6" onDismiss={() => setError('')}>{error}</Alert>}

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="space-y-5">
              <Field label="Tiêu đề" htmlFor="a-title" required aside={<Counter value={values.title.length} max={180} />}>
                <Input id="a-title" required maxLength={180} value={values.title} onChange={(e) => update('title', e.target.value)} placeholder="VD: Cách sạc xe máy điện đúng cách để pin bền lâu" className="h-11 text-base font-medium" />
              </Field>
              <Field label="Mô tả ngắn" htmlFor="a-excerpt" aside={<Counter value={values.excerpt.length} max={320} />} hint="Hiển thị ở danh sách bài viết và dùng làm mô tả SEO nếu để trống.">
                <Textarea id="a-excerpt" maxLength={320} rows={3} value={values.excerpt} onChange={(e) => update('excerpt', e.target.value)} placeholder="Tóm tắt nội dung chính trong 1–2 câu." />
              </Field>
            </div>
          </Card>

          <Card
            title="Nội dung"
            description="Chọn đoạn văn bản để định dạng; không cần gõ ký hiệu Markdown."
            actions={<span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500"><Clock size={13} /> {words} từ · ~{readingTime} phút đọc</span>}
          >
            <RichTextEditor value={values.content} onChange={(content) => update('content', content)} onUploadImage={uploadInlineImage} disabled={saving} />
          </Card>

          <Card title="SEO" description="Tối ưu cách bài viết hiển thị trên Google.">
            <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Xem trước trên Google</p>
              <p className="mt-2 truncate text-xs text-emerald-700">{siteUrl().replace(/^https?:\/\//, '')} › tin-tuc › …</p>
              <p className="mt-0.5 line-clamp-1 text-lg leading-snug text-[#1a0dab]">{seoTitle}</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">{seoDesc}</p>
            </div>
            <div className="space-y-5">
              <Field label="SEO title" htmlFor="a-seo-title" aside={<Counter value={values.seoTitle.length} max={60} />} hint="Để trống sẽ dùng tiêu đề bài viết.">
                <Input id="a-seo-title" maxLength={60} value={values.seoTitle} onChange={(e) => update('seoTitle', e.target.value)} placeholder={values.title || 'Tiêu đề hiển thị trên Google'} />
              </Field>
              <Field label="Meta description" htmlFor="a-seo-desc" aside={<Counter value={values.seoDescription.length} max={160} />} hint="Để trống sẽ dùng mô tả ngắn.">
                <Textarea id="a-seo-desc" maxLength={160} rows={3} value={values.seoDescription} onChange={(e) => update('seoDescription', e.target.value)} placeholder={values.excerpt || 'Mô tả hiển thị dưới tiêu đề trên Google'} />
              </Field>
              <Field label="Canonical URL" htmlFor="a-canonical" hint="Chỉ điền khi bài viết được đăng lại từ nguồn khác.">
                <Input id="a-canonical" type="url" value={values.canonicalUrl} onChange={(e) => update('canonicalUrl', e.target.value)} placeholder="https://…" />
              </Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          <Card title="Xuất bản">
            <div className="space-y-5">
              <Field label="Trạng thái" htmlFor="a-status">
                <Select<ArticleStatus>
                  id="a-status"
                  value={values.status}
                  onChange={(v) => update('status', v)}
                  options={[
                    { label: 'Bản nháp', value: 'DRAFT', description: 'Chỉ quản trị viên thấy' },
                    { label: 'Đã đăng', value: 'PUBLISHED', description: 'Hiển thị công khai trên website' },
                    { label: 'Lưu trữ', value: 'ARCHIVED', description: 'Ẩn khỏi website' },
                  ]}
                />
              </Field>
              <Checkbox checked={values.featured} onChange={(v) => update('featured', v)} label="Bài viết nổi bật" description="Ưu tiên hiển thị ở đầu mục Tin tức." />
            </div>
          </Card>

          <Card title="Ảnh cover">
            {values.thumbnail ? (
              <div className="group relative mb-4 aspect-[16/9] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={values.thumbnail} alt={values.thumbnailAlt || 'Ảnh cover'} className="size-full object-cover" />
                <button type="button" onClick={() => update('thumbnail', '')} className="absolute right-2 top-2 rounded-md bg-white/95 p-1.5 text-red-600 opacity-0 shadow-sm transition group-hover:opacity-100 focus-visible:opacity-100" aria-label="Bỏ ảnh cover"><Trash2 size={14} /></button>
              </div>
            ) : null}
            <label className={cn('mb-4 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 px-3 py-4 text-sm font-medium text-slate-500 transition hover:border-vf-blue hover:bg-blue-50/40 hover:text-vf-blue', uploadingCover && 'pointer-events-none opacity-60')}>
              {uploadingCover ? <span className="size-4 animate-spin rounded-full border-2 border-slate-200 border-t-vf-blue" /> : <ImagePlus size={17} />}
              {uploadingCover ? 'Đang tải ảnh…' : values.thumbnail ? 'Đổi ảnh khác' : 'Tải ảnh cover'}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => void uploadCover(e)} disabled={uploadingCover} className="sr-only" />
            </label>
            <div className="space-y-4">
              <Field label="Hoặc dán URL ảnh" htmlFor="a-thumb">
                <Input id="a-thumb" type="url" value={values.thumbnail} onChange={(e) => update('thumbnail', e.target.value)} placeholder="https://…" />
              </Field>
              <Field label="Mô tả ảnh (alt)" htmlFor="a-alt" hint="Giúp SEO và người dùng trình đọc màn hình.">
                <Input id="a-alt" maxLength={180} value={values.thumbnailAlt} onChange={(e) => update('thumbnailAlt', e.target.value)} placeholder="Mô tả nội dung bức ảnh" />
              </Field>
            </div>
          </Card>

          <Card title="Phân loại">
            <div className="space-y-4">
              <Field label="Danh mục" htmlFor="a-cat">
                <Input id="a-cat" maxLength={80} value={values.category} onChange={(e) => update('category', e.target.value)} />
              </Field>
              <Field label="Tags" htmlFor="a-tags" hint="Phân cách bằng dấu phẩy.">
                <Input id="a-tags" value={values.tags} onChange={(e) => update('tags', e.target.value)} placeholder="sạc xe, pin LFP, hướng dẫn" />
              </Field>
              <Field label="Tác giả" htmlFor="a-author">
                <Input id="a-author" maxLength={80} value={values.author} onChange={(e) => update('author', e.target.value)} />
              </Field>
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
