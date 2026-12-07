import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Calendar, Clock3, Eye, Tag } from '@/components/icons';
import { notFound } from 'next/navigation';
import { ArticleViewTracker } from '@/components/news/ArticleViewTracker';
import { ShareActions } from '@/components/news/ShareActions';
import { ArticleContent, getArticleHeadings } from '@/components/news/ArticleContent';
import { ArticleTableOfContents } from '@/components/news/ArticleTableOfContents';
import { articleDescription, formatArticleDate, getArticleResult, getRelatedArticles, siteUrl } from '@/lib/articles';
import ArticleUnavailable from '@/components/news/ArticleUnavailable';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getArticleResult(slug);
  if (result.kind !== 'found') return { title: result.kind === 'missing' ? 'Không tìm thấy bài viết' : 'Tin tức đang gián đoạn', robots: { index: false, follow: false } };
  const article = result.article;
  const title = article.seoTitle || article.title;
  const description = article.seoDescription || articleDescription(article);
  const url = article.canonicalUrl || `/tin-tuc/${article.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: 'article', url, title, description, publishedTime: article.publishedAt, modifiedTime: article.updatedAt, authors: [article.author], ...(article.thumbnail ? { images: [{ url: article.thumbnail, alt: article.thumbnailAlt || article.title }] } : {}) }, twitter: { card: 'summary_large_image', title, description, ...(article.thumbnail ? { images: [article.thumbnail] } : {}) } };
}

export default async function TinTucDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await getArticleResult(slug);
  if (result.kind === 'missing') notFound();
  if (result.kind === 'unavailable') return <ArticleUnavailable />;
  const article = result.article;
  const related = await getRelatedArticles(slug) || [];
  const headings = getArticleHeadings(article.content);
  const articleUrl = `${siteUrl()}/tin-tuc/${article.slug}`;
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Article', headline: article.title, description: article.seoDescription || articleDescription(article), image: article.thumbnail ? [article.thumbnail] : undefined, datePublished: article.publishedAt, dateModified: article.updatedAt, author: { '@type': 'Organization', name: article.author }, publisher: { '@type': 'Organization', name: 'Xe Điện Phương Anh' }, mainEntityOfPage: articleUrl };

  return <main className="min-h-screen bg-white pb-24"><ArticleViewTracker slug={article.slug} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <div className="border-b border-slate-100 bg-slate-50"><div className="mx-auto max-w-[1040px] px-4 py-4 text-sm text-slate-500"><Link className="hover:text-vf-blue" href="/">Trang chủ</Link> <span className="mx-2">/</span><Link className="hover:text-vf-blue" href="/tin-tuc">Tin tức</Link> <span className="mx-2">/</span><span className="line-clamp-1">{article.title}</span></div></div>
    <article className="mx-auto max-w-[1040px] px-4 py-10 md:py-16"><Link href="/tin-tuc" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-vf-blue"><ArrowLeft size={17} /> Tất cả bài viết</Link><p className="mt-9 text-xs font-black uppercase tracking-[.18em] text-vf-blue">{article.category}</p><h1 className="mt-4 max-w-4xl text-4xl font-black leading-[1.13] tracking-tight text-slate-950 md:text-6xl">{article.title}</h1><p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600 md:text-xl">{articleDescription(article, 320)}</p><div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-y border-slate-100 py-5"><div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold uppercase tracking-wider text-slate-500"><span>Viết bởi {article.author}</span><span className="inline-flex items-center gap-1"><Calendar size={14} />{formatArticleDate(article.publishedAt)}</span><span className="inline-flex items-center gap-1"><Clock3 size={14} />{article.readingTime} phút đọc</span><span className="inline-flex items-center gap-1"><Eye size={14} />{article.viewCount} lượt xem</span></div><ShareActions title={article.title} /></div>
      {article.thumbnail && <figure className="my-10 overflow-hidden rounded-[2rem] bg-slate-100"><img src={article.thumbnail} alt={article.thumbnailAlt || article.title} className="max-h-[620px] w-full object-cover" /></figure>}
      <div className={headings.length ? 'grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12' : ''}>
        {headings.length > 0 && <ArticleTableOfContents headings={headings} />}
        <div className="min-w-0"><ArticleContent content={article.content} /></div>
      </div>
      {article.tags.length > 0 && <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-7"><Tag size={17} className="text-vf-blue" />{article.tags.map((tag) => <span key={tag} className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">#{tag}</span>)}</div>}
      <section className="relative mt-10 overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-6 md:flex md:items-center md:justify-between md:gap-8 md:p-8" aria-labelledby="article-cta-title"><div className="pointer-events-none absolute -right-10 -top-14 size-48 rounded-full bg-blue-200/40 blur-3xl" /><div className="relative max-w-xl"><p className="text-xs font-black uppercase tracking-[.16em] text-vf-blue">Tìm xe hợp nhu cầu</p><h2 id="article-cta-title" className="mt-2 text-2xl font-black leading-tight text-slate-950">Bạn đang cân nhắc mẫu xe điện nào?</h2><p className="mt-2 leading-7 text-slate-600">Khám phá các mẫu xe phù hợp cho đi học, đi làm và di chuyển hằng ngày.</p></div><Link href="/xe-moi" className="relative mt-5 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-vf-blue px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-vf-blue-dark md:mt-0">Xem các mẫu xe phù hợp <ArrowRight size={17} aria-hidden="true" /></Link></section>
    </article>
    {related.length > 0 && <section className="bg-slate-50 py-16"><div className="mx-auto max-w-[1040px] px-4"><h2 className="text-3xl font-black text-slate-950">Bài viết liên quan</h2><div className="mt-7 grid gap-6 md:grid-cols-3">{related.map((item) => <Link key={item.id} href={`/tin-tuc/${item.slug}`} className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-lg"><img src={item.thumbnail || '/logo.png'} alt={item.thumbnailAlt || item.title} className="aspect-[16/10] w-full object-cover" /><div className="p-5"><p className="text-xs font-black uppercase tracking-wider text-vf-blue">{item.category}</p><h3 className="mt-2 line-clamp-2 font-black leading-snug text-slate-900">{item.title}</h3></div></Link>)}</div></div></section>}
  </main>;
}
