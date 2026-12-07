import { Fragment, type ReactNode } from 'react';
import { CircleAlert, Info, Lightbulb } from '@/components/icons';

export type ArticleHeading = {
  id: string;
  title: string;
  level: 2 | 3;
};

type CalloutKind = 'note' | 'tip' | 'warning';

const headingPattern = /^(#{2,3})\s+(.+?)\s*#*\s*$/;
const imagePattern = /^!\[([^\]]*)\]\(([^\s)]+)(?:\s+(?:"([^"]*)"|'([^']*)'))?\)$/;
const tableDividerPattern = /^:?-{3,}:?$/;

function headingFromLine(line: string) {
  const match = line.trim().match(headingPattern);
  if (!match) return null;
  return { level: match[1].length as 2 | 3, title: match[2].trim() };
}

function slugifyHeading(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'muc-noi-dung';
}

export function getArticleHeadings(content: string): ArticleHeading[] {
  const used = new Map<string, number>();
  return content.replace(/\r\n/g, '\n').split('\n').flatMap((line) => {
    const heading = headingFromLine(line);
    if (!heading) return [];
    const baseId = slugifyHeading(heading.title);
    const nextCount = (used.get(baseId) || 0) + 1;
    used.set(baseId, nextCount);
    return [{ id: nextCount === 1 ? baseId : `${baseId}-${nextCount}`, ...heading }];
  });
}

function isSafeHref(value: string) {
  return /^(https?:\/\/|mailto:|tel:|\/)/i.test(value) && !value.startsWith('//');
}

function isSafeImageSrc(value: string) {
  return /^(https?:\/\/|\/)/i.test(value) && !value.startsWith('//');
}

function InlineMarkdown({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^\s)]+(?:\s+(?:"[^"]*"|'[^']*'))?\))/g);
  return <>{parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-extrabold text-slate-900">{part.slice(2, -2)}</strong>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^\s)]+)(?:\s+(?:"[^"]*"|'[^']*'))?\)$/);
    if (link && isSafeHref(link[2])) {
      const external = /^https?:\/\//i.test(link[2]);
      return <a key={index} href={link[2]} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="font-bold text-vf-blue underline decoration-blue-200 underline-offset-4 hover:text-blue-700">{link[1]}</a>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  })}</>;
}

function Table({ rows }: { rows: string[][] }) {
  const [header, ...body] = rows;
  return <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="min-w-full text-left text-sm leading-6"><caption className="sr-only">Bảng so sánh trong bài viết</caption><thead className="bg-slate-900 text-white"><tr>{header.map((cell, index) => <th key={index} scope="col" className="min-w-36 px-4 py-3.5 font-extrabold md:px-5"><InlineMarkdown text={cell} /></th>)}</tr></thead><tbody className="divide-y divide-slate-100">{body.map((row, rowIndex) => <tr key={rowIndex} className="even:bg-slate-50/70">{header.map((_, cellIndex) => <td key={cellIndex} className="px-4 py-3.5 align-top text-slate-700 md:px-5"><InlineMarkdown text={row[cellIndex] || ''} /></td>)}</tr>)}</tbody></table></div></div>;
}

function parseTableRow(line: string) {
  return line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
}

function isTableRow(line: string) {
  return /^\s*\|.+\|\s*$/.test(line);
}

function isTableDivider(line: string) {
  return isTableRow(line) && parseTableRow(line).every((cell) => tableDividerPattern.test(cell));
}

function Callout({ kind, title, children, preview }: { kind: CalloutKind; title?: string; children: ReactNode; preview: boolean }) {
  const styles = {
    note: { icon: Info, container: 'border-blue-200 bg-blue-50/80 text-blue-950', iconWrap: 'bg-vf-blue text-white', title: 'Lưu ý' },
    tip: { icon: Lightbulb, container: 'border-emerald-200 bg-emerald-50/80 text-emerald-950', iconWrap: 'bg-emerald-500 text-white', title: 'Mẹo hữu ích' },
    warning: { icon: CircleAlert, container: 'border-amber-200 bg-amber-50/90 text-amber-950', iconWrap: 'bg-amber-500 text-white', title: 'Cần lưu ý' },
  }[kind];
  const Icon = styles.icon;
  return <aside className={`my-7 rounded-2xl border p-4 ${preview ? 'text-sm' : 'p-5'} ${styles.container}`}><div className="flex gap-3"><span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}><Icon size={17} aria-hidden="true" /></span><div className="min-w-0"><p className="font-black">{title || styles.title}</p><div className={`mt-1.5 ${preview ? 'leading-6' : 'leading-7'} opacity-90`}>{children}</div></div></div></aside>;
}

function CalloutBody({ lines }: { lines: string[] }) {
  return <div className="space-y-2">{lines.filter(Boolean).map((line, index) => {
    if (line.startsWith('- ')) return <div key={index} className="flex gap-2"><span aria-hidden="true">•</span><span><InlineMarkdown text={line.slice(2)} /></span></div>;
    return <p key={index}><InlineMarkdown text={line} /></p>;
  })}</div>;
}

function quoteKind(text: string): { kind: CalloutKind; title?: string; body: string } | null {
  const match = text.match(/^(?:\[!(NOTE|TIP|WARNING|IMPORTANT)\]\s*)?(Lưu ý|Mẹo(?: hay| hữu ích)?|Cảnh báo|Quan trọng)?\s*[:\-–]?\s*(.*)$/i);
  if (!match) return null;
  const marker = (match[1] || match[2] || '').toLowerCase();
  if (!marker) return null;
  const kind: CalloutKind = /tip|mẹo/.test(marker) ? 'tip' : /warning|important|cảnh báo|quan trọng/.test(marker) ? 'warning' : 'note';
  return { kind, title: match[2], body: match[3] || (match[2] ? '' : text) };
}

function captionFromLine(line: string) {
  const match = line.trim().match(/^\*?(?:chú thích(?: ảnh)?|ảnh)\s*:\s*(.+?)\*?$/i);
  return match?.[1]?.trim();
}

export function ArticleContent({ content, preview = false }: { content: string; preview?: boolean }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const headings = getArticleHeadings(content);
  const blocks: ReactNode[] = [];
  const paragraphClass = preview ? 'text-sm leading-7 text-slate-600' : 'text-[1.05rem] leading-8 text-slate-700 md:text-lg';
  let index = 0;
  let headingIndex = 0;

  const pushParagraph = (paragraphLines: string[], key: number) => {
    if (!paragraphLines.length) return;
    blocks.push(<p key={`paragraph-${key}`} className={paragraphClass}>{paragraphLines.map((line, lineIndex) => <Fragment key={lineIndex}>{lineIndex > 0 && <br />}<InlineMarkdown text={line.trim()} /></Fragment>)}</p>);
  };

  while (index < lines.length) {
    const rawLine = lines[index];
    const line = rawLine.trim();
    if (!line) { index += 1; continue; }

    const heading = headingFromLine(rawLine);
    if (heading) {
      const currentHeading = headings[headingIndex++];
      const className = heading.level === 2
        ? (preview ? 'scroll-mt-28 pt-3 text-xl font-black text-slate-900' : 'scroll-mt-28 pt-5 text-2xl font-black leading-tight text-slate-900 md:text-3xl')
        : (preview ? 'scroll-mt-28 pt-2 text-lg font-black text-slate-900' : 'scroll-mt-28 pt-4 text-xl font-black text-slate-900 md:text-2xl');
      const HeadingTag = heading.level === 2 ? 'h2' : 'h3';
      blocks.push(<HeadingTag key={`heading-${index}`} id={currentHeading?.id} className={className}>{heading.title}</HeadingTag>);
      index += 1;
      continue;
    }

    const image = line.match(imagePattern);
    if (image && isSafeImageSrc(image[2])) {
      const nextCaption = !image[3] && !image[4] ? captionFromLine(lines[index + 1] || '') : undefined;
      const caption = image[3] || image[4] || nextCaption;
      blocks.push(<figure key={`image-${index}`} className="my-8 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 shadow-sm"><img src={image[2]} alt={image[1] || 'Hình minh họa bài viết'} className="max-h-[620px] w-full object-cover" />{caption && <figcaption className="border-t border-slate-100 bg-white px-4 py-3 text-center text-sm italic leading-6 text-slate-500"><InlineMarkdown text={caption} /></figcaption>}</figure>);
      index += nextCaption ? 2 : 1;
      continue;
    }

    const calloutStart = line.match(/^:::(note|tip|warning|info)(?:\s+(.+))?$/i);
    if (calloutStart) {
      const calloutLines: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== ':::') { calloutLines.push(lines[index]); index += 1; }
      if (index < lines.length) index += 1;
      const normalizedKind: CalloutKind = calloutStart[1].toLowerCase() === 'info' ? 'note' : calloutStart[1].toLowerCase() as CalloutKind;
      blocks.push(<Callout key={`callout-${index}`} kind={normalizedKind} title={calloutStart[2]} preview={preview}><CalloutBody lines={calloutLines} /></Callout>);
      continue;
    }

    if (isTableRow(rawLine) && isTableDivider(lines[index + 1] || '')) {
      const tableRows: string[][] = [parseTableRow(rawLine)];
      index += 2;
      while (index < lines.length && isTableRow(lines[index])) { tableRows.push(parseTableRow(lines[index])); index += 1; }
      blocks.push(<Table key={`table-${index}`} rows={tableRows} />);
      continue;
    }

    if (/^---+$/.test(line)) {
      blocks.push(<hr key={`divider-${index}`} className="my-9 border-slate-200" />);
      index += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      const quote = line.slice(2).trim();
      const alert = quoteKind(quote);
      if (alert) blocks.push(<Callout key={`quote-${index}`} kind={alert.kind} title={alert.title} preview={preview}><InlineMarkdown text={alert.body} /></Callout>);
      else blocks.push(<blockquote key={`quote-${index}`} className={`${paragraphClass} border-l-4 border-vf-blue bg-blue-50 px-4 py-3 font-medium italic text-slate-700`}><InlineMarkdown text={quote} /></blockquote>);
      index += 1;
      continue;
    }

    if (line.startsWith('- ')) {
      const listItems: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith('- ')) { listItems.push(lines[index].trim().slice(2)); index += 1; }
      blocks.push(<ul key={`list-${index}`} className={`${paragraphClass} my-1 ml-5 list-disc space-y-2 pl-1 marker:text-vf-blue`}>{listItems.map((item, itemIndex) => <li key={itemIndex}><InlineMarkdown text={item} /></li>)}</ul>);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const listItems: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) { listItems.push(lines[index].trim().replace(/^\d+\.\s+/, '')); index += 1; }
      blocks.push(<ol key={`ordered-list-${index}`} className={`${paragraphClass} my-1 ml-5 list-decimal space-y-2 pl-1 marker:font-black marker:text-vf-blue`}>{listItems.map((item, itemIndex) => <li key={itemIndex}><InlineMarkdown text={item} /></li>)}</ol>);
      continue;
    }

    const paragraphLines: string[] = [];
    while (index < lines.length) {
      const candidate = lines[index];
      const trimmedCandidate = candidate.trim();
      if (!trimmedCandidate || headingFromLine(candidate) || candidate.trim().match(imagePattern) || candidate.trim().match(/^:::(note|tip|warning|info)(?:\s+.+)?$/i) || (isTableRow(candidate) && isTableDivider(lines[index + 1] || '')) || /^---+$/.test(trimmedCandidate) || trimmedCandidate.startsWith('> ') || trimmedCandidate.startsWith('- ') || /^\d+\.\s+/.test(trimmedCandidate)) break;
      paragraphLines.push(candidate);
      index += 1;
    }
    pushParagraph(paragraphLines, index);
  }

  return <div className={preview ? 'space-y-3' : 'space-y-6'}>{blocks}</div>;
}
