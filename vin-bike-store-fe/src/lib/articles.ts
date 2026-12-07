export type ArticleStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type Article = { id: number; title: string; slug: string; excerpt: string; content: string; thumbnail: string | null; thumbnailAlt: string | null; category: string; tags: string[]; author: string; status: ArticleStatus; featured: boolean; seoTitle: string | null; seoDescription: string | null; canonicalUrl: string | null; readingTime: number; viewCount: number; publishedAt: string; createdAt: string; updatedAt: string };
export type ArticleList = { data: Article[]; meta: { page: number; limit: number; total: number; totalPages: number }; categories: string[] };

import { getApiUrl } from './api';
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

const fallbackArticlePhotos: Record<string, { url: string; alt: string }> = {
  'cach-sac-xe-may-dien-dung-cach': {
    url: 'https://images.pexels.com/photos/37807346/pexels-photo-37807346/free-photo-of-electric-scooter-charging-at-urban-station.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Xe máy điện đang sạc tại trạm sạc trong thành phố',
  },
  'nen-chon-vinfast-evo200-hay-feliz-s': {
    url: 'https://images.pexels.com/photos/33267582/pexels-photo-33267582/free-photo-of-scooters-in-vietnam-with-flags-displayed.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Các mẫu xe tay ga trưng bày tại Việt Nam',
  },
  '7-buoc-cham-soc-xe-may-dien-mua-mua': {
    url: 'https://images.pexels.com/photos/33136687/pexels-photo-33136687/free-photo-of-man-riding-scooter-through-rainy-street.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Chăm sóc xe máy điện trong mùa mưa',
  },
  'chon-xe-may-dien-cho-hoc-sinh': {
    url: 'https://images.pexels.com/photos/34022698/pexels-photo-34022698/free-photo-of-young-man-studying-next-to-a-scooter-in-vietnam.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Chọn xe máy điện cho học sinh',
  },
  'lich-bao-duong-xe-may-dien': {
    url: 'https://images.pexels.com/photos/3822843/pexels-photo-3822843.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Lịch bảo dưỡng xe máy điện',
  },
  'thoi-quen-di-xe-dien-tiet-kiem-nang-luong': {
    url: 'https://images.pexels.com/photos/17626675/pexels-photo-17626675/free-photo-of-woman-with-a-scooter-on-the-street-in-city.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Thói quen sử dụng xe điện tiết kiệm năng lượng',
  },
  'chuan-bi-truoc-khi-ghe-cua-hang-xem-xe-dien': {
    url: 'https://images.pexels.com/photos/30664991/pexels-photo-30664991/free-photo-of-vintage-scooters-parked-on-urban-street.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Các mẫu xe tay ga đỗ bên ngoài cửa hàng trong thành phố',
  },
  'kiem-tra-xe-may-dien-truoc-chuyen-di-xa': {
    url: 'https://images.pexels.com/photos/19570515/pexels-photo-19570515/free-photo-of-man-riding-a-motorbike-on-the-road-in-a-valley.jpeg?auto=compress&cs=tinysrgb&w=1600',
    alt: 'Kiểm tra xe máy điện trước chuyến đi xa',
  },
};

function articleImageUrl(value: string | null | undefined, slug?: string) {
  const image = value?.trim();
  if (!image) return null;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith('/news/') && slug) return fallbackArticlePhotos[slug]?.url || null;
  return image;
}

export function articleThumbnail(article: Pick<Article, 'slug' | 'thumbnail'>) {
  return articleImageUrl(article.thumbnail, article.slug) || fallbackArticlePhotos[article.slug]?.url || null;
}

function withLocalArticlePhoto<T extends Article>(article: T): T {
  const photo = fallbackArticlePhotos[article.slug];
  const thumbnail = articleImageUrl(article.thumbnail, article.slug) || photo?.url || null;
  const content = article.thumbnail && thumbnail && article.thumbnail !== thumbnail
    ? article.content.replaceAll(article.thumbnail, thumbnail)
    : article.content;
  return {
    ...article,
    thumbnail,
    thumbnailAlt: article.thumbnailAlt?.trim() || photo?.alt || article.title,
    content,
  };
}

function withLocalArticlePhotos(list: ArticleList): ArticleList {
  return { ...list, data: list.data.map(withLocalArticlePhoto) };
}

async function articleFetch<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${getApiUrl()}${path}`, { cache: 'no-store' });
    if (!response.ok) return null;
    return response.json() as Promise<T>;
  } catch { return null; }
}

export function getArticles(params: { page?: number; category?: string; q?: string; limit?: number } = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => { if (value) search.set(key, String(value)); });
  return articleFetch<ArticleList>(`/articles${search.size ? `?${search}` : ''}`).then((list) => list ? withLocalArticlePhotos(list) : list);
}
export function getArticle(slug: string) { return articleFetch<Article>(`/articles/${encodeURIComponent(slug)}`).then((article) => article ? withLocalArticlePhoto(article) : article); }
export async function getArticleResult(slug: string): Promise<{ kind: 'found'; article: Article } | { kind: 'missing' } | { kind: 'unavailable' }> {
  try {
    const response = await fetch(`${getApiUrl()}/articles/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (response.status === 404) return { kind: 'missing' };
    if (!response.ok) return { kind: 'unavailable' };
    const payload = await response.json() as Article | { data?: Article };
    const article = typeof (payload as Article).id === 'number' ? payload as Article : (payload as { data?: Article }).data;
    return article?.id ? { kind: 'found', article: withLocalArticlePhoto(article) } : { kind: 'unavailable' };
  } catch {
    return { kind: 'unavailable' };
  }
}
export function getRelatedArticles(slug: string) { return articleFetch<Article[]>(`/articles/related/${encodeURIComponent(slug)}`).then((articles) => articles?.map(withLocalArticlePhoto) ?? articles); }
export function formatArticleDate(value: string) { return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(value)); }
export function articleDescription(article: Pick<Article, 'excerpt' | 'content'>, length = 160) { return (article.excerpt || article.content.replace(/<[^>]*>/g, ' ').replace(/[#*_>`]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, length); }
