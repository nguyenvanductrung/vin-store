"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Archive, ExternalLink, FileText, Pencil, Plus, Star } from '@/components/icons';
import { adminFetch } from '@/lib/admin-api';
import type { Article, ArticleStatus } from '@/lib/articles';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, Card, EmptyState, PageHeader, SearchInput, SegmentedTabs, TableSkeleton, Thumb, Toolbar } from '@/components/admin/kit';
import { readError, useConfirm, useToast } from '@/components/admin/feedback';
import { articleStatus } from '@/lib/admin-labels';

type Filter = '' | ArticleStatus;

export default function AdminArticlesPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Filter>('');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => setAppliedQuery(query.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    const search = new URLSearchParams();
    if (status) search.set('status', status);
    if (appliedQuery) search.set('q', appliedQuery);
    adminFetch(`/articles/admin?${search}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(await readError(response, 'Không thể tải danh sách bài viết.'));
        const data = await response.json() as { data: Article[] };
        if (active) { setArticles(data.data); setError(''); }
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Lỗi kết nối máy chủ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [status, appliedQuery, reloadKey]);

  const changeStatus = (value: Filter) => { setStatus(value); setLoading(true); };

  const archive = async (article: Article) => {
    const ok = await confirm({
      title: `Lưu trữ "${article.title}"?`,
      description: 'Bài viết sẽ không còn hiển thị trên website. Bạn có thể mở lại và xuất bản bất cứ lúc nào.',
      confirmLabel: 'Lưu trữ',
    });
    if (!ok) return;
    const res = await adminFetch(`/articles/${article.id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Không thể lưu trữ bài viết', await readError(res, '')); return; }
    toast.success('Đã lưu trữ bài viết');
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  return (
    <div>
      <PageHeader
        title="Tin tức & Blog"
        description="Bài viết hiển thị ở mục Tin tức trên website và được Google lập chỉ mục."
        actions={<ButtonLink href="/admin/articles/new" variant="primary"><Plus size={16} /> Viết bài mới</ButtonLink>}
      />

      {error && <Alert className="mb-4">{error}</Alert>}

      <Card flush>
        <Toolbar className="justify-between">
          <SegmentedTabs<Filter>
            value={status}
            onChange={changeStatus}
            items={[
              { value: '', label: 'Tất cả' },
              { value: 'PUBLISHED', label: 'Đã đăng' },
              { value: 'DRAFT', label: 'Bản nháp' },
              { value: 'ARCHIVED', label: 'Lưu trữ' },
            ]}
          />
          <SearchInput value={query} onChange={(v) => { setQuery(v); setLoading(true); }} placeholder="Tìm theo tiêu đề" className="sm:w-72" />
        </Toolbar>

        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Bài viết</TableHead>
              <TableHead>Danh mục</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>SEO</TableHead>
              <TableHead className="w-32 text-right"><span className="sr-only">Thao tác</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableSkeleton rows={6} columns={5} /> : articles.length === 0 ? (
              <tr><td colSpan={5}>
                {status || appliedQuery
                  ? <EmptyState icon={FileText} title="Không có bài viết phù hợp" action={<Button size="sm" variant="secondary" onClick={() => { setQuery(''); changeStatus(''); }}>Xóa bộ lọc</Button>} />
                  : <EmptyState icon={FileText} title="Chưa có bài viết" description="Bài viết giúp khách tìm thấy cửa hàng trên Google." action={<ButtonLink href="/admin/articles/new" variant="primary" size="sm"><Plus size={15} /> Viết bài đầu tiên</ButtonLink>} />}
              </td></tr>
            ) : articles.map((article) => {
              const s = articleStatus[article.status] ?? articleStatus.DRAFT;
              const seoOk = Boolean(article.seoTitle && article.seoDescription);
              return (
                <TableRow key={article.id}>
                  <TableCell>
                    <Link href={`/admin/articles/edit/${article.id}`} className="group flex items-center gap-3">
                      <Thumb src={article.thumbnail} alt="" icon={FileText} className="h-12 w-16" />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          {article.featured && <Star size={13} weight="fill" className="shrink-0 text-amber-400" aria-label="Nổi bật" />}
                          <span className="line-clamp-1 max-w-md font-medium text-slate-900 group-hover:text-vf-blue">{article.title}</span>
                        </span>
                        <span className="block max-w-md truncate text-xs text-slate-500">/tin-tuc/{article.slug}</span>
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm">{article.category}</TableCell>
                  <TableCell><Badge variant={s.tone} dot>{s.label}</Badge></TableCell>
                  <TableCell>{seoOk ? <Badge variant="success">Đầy đủ</Badge> : <Badge variant="warning">Cần bổ sung</Badge>}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-0.5">
                      {article.status === 'PUBLISHED' && (
                        <a href={`/tin-tuc/${article.slug}`} target="_blank" rel="noreferrer" title="Xem trên website" aria-label={`Xem ${article.title}`} className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"><ExternalLink size={15} /></a>
                      )}
                      <ButtonLink href={`/admin/articles/edit/${article.id}`} variant="ghost" size="icon-sm" title="Chỉnh sửa" aria-label={`Sửa ${article.title}`}><Pencil size={15} /></ButtonLink>
                      {article.status !== 'ARCHIVED' && (
                        <Button variant="danger-soft" size="icon-sm" onClick={() => void archive(article)} title="Lưu trữ" aria-label={`Lưu trữ ${article.title}`}><Archive size={15} /></Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
