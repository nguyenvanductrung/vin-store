import type { MetadataRoute } from 'next';
import { getArticles, siteUrl } from '@/lib/articles';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl(); const result = await getArticles({ limit: 100 });
  return [{ url: `${base}/tin-tuc`, changeFrequency: 'daily', priority: 0.8 }, ...(result?.data.map((article) => ({ url: `${base}/tin-tuc/${article.slug}`, lastModified: article.updatedAt, changeFrequency: 'weekly' as const, priority: 0.7, ...(article.thumbnail ? { images: [article.thumbnail] } : {}) })) || [])];
}
