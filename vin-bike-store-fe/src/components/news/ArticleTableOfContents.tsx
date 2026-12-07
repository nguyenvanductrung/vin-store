import { BookOpen, List } from '@/components/icons';
import type { ArticleHeading } from './ArticleContent';

export function ArticleTableOfContents({ headings }: { headings: ArticleHeading[] }) {
  if (!headings.length) return null;

  return <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Mục lục bài viết">
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3.5 text-sm font-black text-slate-900">
        <span className="flex size-7 items-center justify-center rounded-lg bg-blue-100 text-vf-blue"><BookOpen size={15} aria-hidden="true" /></span>
        Mục lục bài viết
        <List size={16} className="ml-auto text-slate-400" aria-hidden="true" />
      </div>
      <nav className="max-h-64 overflow-y-auto p-2.5" aria-label="Đi tới phần trong bài viết">
        <ol className="space-y-0.5">
          {headings.map((heading) => <li key={heading.id} className={heading.level === 3 ? 'pl-3' : ''}>
            <a href={`#${heading.id}`} className={`block rounded-lg px-3 py-2 text-sm leading-5 text-slate-600 transition hover:bg-blue-50 hover:text-vf-blue ${heading.level === 2 ? 'font-bold' : 'text-[13px]'}`}>{heading.title}</a>
          </li>)}
        </ol>
      </nav>
    </div>
  </aside>;
}
