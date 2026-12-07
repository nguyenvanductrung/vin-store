"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArticleForm } from '@/components/admin/ArticleForm';
import { Alert, PageHeader, PageLoader } from '@/components/admin/kit';
import { adminFetch } from '@/lib/admin-api';
import type { Article } from '@/lib/articles';

export default function EditArticlePage() {
  const params = useParams<{ id: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch(`/articles/admin/${params.id}`)
      .then(async (response) => {
        if (!response.ok) { if (active) setFailed(true); return; }
        const data = await response.json() as Article;
        if (active) setArticle(data);
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [params.id]);

  if (failed) {
    return (
      <div>
        <PageHeader title="Chỉnh sửa bài viết" backHref="/admin/articles" backLabel="Tin tức & Blog" />
        <Alert>Không tìm thấy bài viết hoặc bạn không có quyền truy cập.</Alert>
      </div>
    );
  }
  if (!article) return <PageLoader label="Đang tải bài viết…" />;
  return <ArticleForm article={article} />;
}
