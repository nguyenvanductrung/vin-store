"use client";
import { useEffect } from 'react';
import { apiFetch } from '@/lib/api';
export function ArticleViewTracker({ slug }: { slug: string }) {
  useEffect(() => { apiFetch(`/articles/${encodeURIComponent(slug)}/view`, { method: 'POST', keepalive: true }).catch(() => undefined); }, [slug]);
  return null;
}
