"use client";

import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Info,
  Link2,
  List,
  Quote,
  Redo2,
  Table2,
  Undo2,
  Upload,
  X,
} from '@/components/icons';
import { type MouseEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { ArticleContent } from '@/components/news/ArticleContent';
import { Select } from '@/components/ui/select';

type EditorMode = 'write' | 'split' | 'preview' | 'source';
type NoteKind = 'note' | 'tip' | 'warning';

type RichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  onUploadImage: (file: File) => Promise<string>;
  disabled?: boolean;
};

type ToolbarButtonProps = {
  label: string;
  icon: ReactNode;
  disabled: boolean;
  onMouseDown: (event: MouseEvent<HTMLButtonElement>) => void;
  onClick: () => void;
};

function ToolbarButton({ label, icon, disabled, onMouseDown, onClick }: ToolbarButtonProps) {
  return <button type="button" onMouseDown={onMouseDown} onClick={onClick} disabled={disabled} title={label} aria-label={label} className="flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-slate-600 transition hover:bg-white hover:text-vf-blue hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40">{icon}</button>;
}

const emptyImage = { url: '', alt: '', caption: '' };
const emptyLink = { url: '', label: '' };

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character] || character);
}

function escapeAttribute(value: string) {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

function safeUrl(value: string) {
  const url = value.trim();
  return /^(https?:\/\/|\/)/i.test(url) ? url : '';
}

function parseCells(row: string) {
  return row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
}

function inlineMarkdownToHtml(value: string) {
  const expression = /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|\/)[^\s)]+\))/g;
  return value.split(expression).map((part) => {
    if (part.startsWith('**') && part.endsWith('**')) return `<strong>${escapeHtml(part.slice(2, -2))}</strong>`;
    const link = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)$/);
    if (link) return `<a href="${escapeAttribute(safeUrl(link[2]))}" target="_blank" rel="noreferrer">${escapeHtml(link[1])}</a>`;
    return escapeHtml(part);
  }).join('');
}

function markdownToEditorHtml(markdown: string) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: string[] = [];

  for (let index = 0; index < lines.length;) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }

    const note = line.match(/^:::(note|tip|warning)(?:\s+(.+))?$/i);
    if (note) {
      const content: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== ':::') { content.push(lines[index]); index += 1; }
      if (index < lines.length) index += 1;
      const kind = note[1].toLowerCase();
      const title = note[2] || (kind === 'warning' ? 'Lưu ý quan trọng' : kind === 'tip' ? 'Mẹo hữu ích' : 'Thông tin cần biết');
      blocks.push(`<aside data-note-kind="${kind}" class="editor-note editor-note-${kind}"><strong class="editor-note-title">${escapeHtml(title)}</strong><div class="editor-note-body"><p>${inlineMarkdownToHtml(content.join('\n').trim() || 'Nhập nội dung lưu ý tại đây.')}</p></div></aside>`);
      continue;
    }

    const image = line.match(/^!\[([^\]]*)\]\(((?:https?:\/\/|\/)[^\s)"]+)(?:\s+"([^"]*)")?\)$/);
    if (image) {
      const caption = image[3] || 'Chú thích ảnh';
      blocks.push(`<figure class="editor-figure"><img src="${escapeAttribute(safeUrl(image[2]))}" alt="${escapeAttribute(image[1])}" /><figcaption>${escapeHtml(caption)}</figcaption></figure>`);
      index += 1;
      continue;
    }

    if (line.startsWith('|') && index + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1])) {
      const headers = parseCells(lines[index]);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lines[index].trim().startsWith('|')) { rows.push(parseCells(lines[index])); index += 1; }
      blocks.push(`<div class="editor-table-wrap"><table><thead><tr>${headers.map((cell) => `<th>${inlineMarkdownToHtml(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${headers.map((_, cellIndex) => `<td>${inlineMarkdownToHtml(row[cellIndex] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }

    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith('- ')) { items.push(lines[index].trim().slice(2)); index += 1; }
      blocks.push(`<ul>${items.map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`).join('')}</ul>`);
      continue;
    }

    if (line.startsWith('> ')) {
      const quote: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith('> ')) { quote.push(lines[index].trim().slice(2)); index += 1; }
      blocks.push(`<blockquote><p>${quote.map(inlineMarkdownToHtml).join('<br />')}</p></blockquote>`);
      continue;
    }

    if (line.startsWith('## ')) { blocks.push(`<h2>${inlineMarkdownToHtml(line.slice(3))}</h2>`); index += 1; continue; }
    if (line.startsWith('### ')) { blocks.push(`<h3>${inlineMarkdownToHtml(line.slice(4))}</h3>`); index += 1; continue; }

    const paragraph: string[] = [];
    while (index < lines.length && lines[index].trim() && !lines[index].trim().startsWith('## ') && !lines[index].trim().startsWith('### ') && !lines[index].trim().startsWith('- ') && !lines[index].trim().startsWith('> ') && !lines[index].trim().startsWith(':::') && !lines[index].trim().startsWith('![') && !lines[index].trim().startsWith('|')) {
      paragraph.push(lines[index].trim()); index += 1;
    }
    blocks.push(`<p>${paragraph.map(inlineMarkdownToHtml).join('<br />')}</p>`);
  }

  return blocks.join('') || '<p><br /></p>';
}

function inlineNodeToMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const element = node as HTMLElement;
  const contents = Array.from(element.childNodes).map(inlineNodeToMarkdown).join('');
  if (element.tagName === 'BR') return '\n';
  if (element.tagName === 'STRONG' || element.tagName === 'B') return `**${contents.trim()}**`;
  if (element.tagName === 'A') {
    const href = safeUrl(element.getAttribute('href') || '');
    return href ? `[${contents.trim() || 'Liên kết'}](${href})` : contents;
  }
  return contents;
}

function blockText(element: Element) {
  return Array.from(element.childNodes).map(inlineNodeToMarkdown).join('').replace(/\n{3,}/g, '\n\n').trim();
}

function tableToMarkdown(table: HTMLTableElement) {
  const rows = Array.from(table.querySelectorAll('tr')).map((row) => Array.from(row.querySelectorAll('th, td')).map((cell) => blockText(cell).replace(/\|/g, '\\|').replace(/\n+/g, ' ').trim()));
  if (!rows.length) return '';
  const width = Math.max(...rows.map((row) => row.length));
  const normalized = rows.map((row) => Array.from({ length: width }, (_, index) => row[index] || ''));
  const header = normalized[0];
  return [`| ${header.join(' | ')} |`, `| ${header.map(() => '---').join(' | ')} |`, ...normalized.slice(1).map((row) => `| ${row.join(' | ')} |`)].join('\n');
}

function nodeToMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent || '').trim();
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const element = node as HTMLElement;
  const tag = element.tagName;
  const children = () => Array.from(element.childNodes).map(nodeToMarkdown).filter(Boolean).join('\n\n');
  const inline = () => blockText(element);

  if (element.classList.contains('editor-table-wrap')) return children();
  if (tag === 'H2') return `## ${inline()}`;
  if (tag === 'H3') return `### ${inline()}`;
  if (tag === 'P' || tag === 'DIV') return inline();
  if (tag === 'UL') return Array.from(element.querySelectorAll(':scope > li')).map((item) => `- ${blockText(item)}`).join('\n');
  if (tag === 'OL') return Array.from(element.querySelectorAll(':scope > li')).map((item) => `- ${blockText(item)}`).join('\n');
  if (tag === 'BLOCKQUOTE') return inline().split('\n').filter(Boolean).map((line) => `> ${line}`).join('\n');
  if (tag === 'FIGURE') {
    const image = element.querySelector('img');
    if (!image) return '';
    const source = safeUrl(image.getAttribute('src') || '');
    if (!source) return '';
    const alt = (image.getAttribute('alt') || 'Ảnh minh họa').replace(/[\]\n]/g, ' ').trim();
    const caption = (element.querySelector('figcaption')?.textContent || '').trim().replace(/["\n]/g, ' ');
    return `![${alt}](${source}${caption && caption !== 'Chú thích ảnh' ? ` "${caption}"` : ''})`;
  }
  if (tag === 'IMG') {
    const source = safeUrl(element.getAttribute('src') || '');
    const alt = (element.getAttribute('alt') || 'Ảnh minh họa').replace(/[\]\n]/g, ' ').trim();
    return source ? `![${alt}](${source})` : '';
  }
  if (tag === 'ASIDE' && element.dataset.noteKind) {
    const kind = element.dataset.noteKind as NoteKind;
    const title = (element.querySelector('.editor-note-title')?.textContent || '').trim();
    const body = Array.from(element.querySelector('.editor-note-body')?.childNodes || []).map(nodeToMarkdown).filter(Boolean).join('\n');
    return `:::${kind}${title ? ` ${title}` : ''}\n${body || 'Nội dung lưu ý'}\n:::`;
  }
  if (tag === 'TABLE') return tableToMarkdown(element as HTMLTableElement);
  return children();
}

function editorHtmlToMarkdown(editor: HTMLElement) {
  return Array.from(editor.childNodes).map(nodeToMarkdown).filter(Boolean).join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function RichTextEditor({ value, onChange, onUploadImage, disabled = false }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const lastEmitted = useRef(value);
  const [mode, setMode] = useState<EditorMode>('write');
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [showTableDialog, setShowTableDialog] = useState(false);
  const [showNoteDialog, setShowNoteDialog] = useState(false);
  const [image, setImage] = useState(emptyImage);
  const [link, setLink] = useState(emptyLink);
  const [note, setNote] = useState<{ kind: NoteKind; title: string; body: string }>({ kind: 'note', title: 'Thông tin cần biết', body: '' });
  const [table, setTable] = useState({ columns: 2, rows: 3 });
  const [uploading, setUploading] = useState(false);

  const wordCount = useMemo(() => value.trim().split(/\s+/).filter(Boolean).length, [value]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (value !== lastEmitted.current || (editor.innerHTML.trim() === '' && value.trim() !== '')) {
      editor.innerHTML = markdownToEditorHtml(value);
      lastEmitted.current = value;
    }
  }, [value]);

  const syncFromEditor = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const markdown = editorHtmlToMarkdown(editor);
    lastEmitted.current = markdown;
    onChange(markdown);
  };

  const saveSelection = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (editor && selection?.rangeCount && selection.anchorNode && editor.contains(selection.anchorNode)) savedRange.current = selection.getRangeAt(0).cloneRange();
  };

  const restoreSelection = () => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (savedRange.current && selection) {
      selection.removeAllRanges();
      selection.addRange(savedRange.current);
    } else {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  };

  const runCommand = (command: string, argument?: string) => {
    const editor = editorRef.current;
    if (!editor || disabled) return;
    restoreSelection();
    document.execCommand(command, false, argument);
    syncFromEditor();
  };

  const insertHtml = (html: string) => {
    const editor = editorRef.current;
    if (!editor || disabled) return;
    restoreSelection();
    document.execCommand('insertHTML', false, html);
    syncFromEditor();
  };

  const openDialog = (kind: 'image' | 'link' | 'table' | 'note') => {
    saveSelection();
    if (kind === 'image') setShowImageDialog(true);
    if (kind === 'link') {
      const selection = window.getSelection()?.toString().trim() || '';
      setLink({ url: '', label: selection });
      setShowLinkDialog(true);
    }
    if (kind === 'table') setShowTableDialog(true);
    if (kind === 'note') setShowNoteDialog(true);
  };

  const insertImage = () => {
    const source = safeUrl(image.url);
    if (!source) return;
    const alt = image.alt.trim() || 'Ảnh minh họa xe điện';
    const caption = image.caption.trim() || 'Chú thích ảnh';
    insertHtml(`<figure class="editor-figure"><img src="${escapeAttribute(source)}" alt="${escapeAttribute(alt)}" /><figcaption>${escapeHtml(caption)}</figcaption></figure><p><br /></p>`);
    setShowImageDialog(false);
    setImage(emptyImage);
  };

  const uploadInlineImage = async (file: File) => {
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      setImage((current) => ({ ...current, url, alt: current.alt || file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ') }));
    } finally {
      setUploading(false);
    }
  };

  const insertLink = () => {
    const url = safeUrl(link.url);
    if (!url) return;
    restoreSelection();
    const selected = window.getSelection()?.toString().trim();
    if (selected) document.execCommand('createLink', false, url);
    else insertHtml(`<a href="${escapeAttribute(url)}" target="_blank" rel="noreferrer">${escapeHtml(link.label.trim() || 'Xem thêm')}</a>`);
    syncFromEditor();
    setShowLinkDialog(false);
    setLink(emptyLink);
  };

  const insertTable = () => {
    const columnCount = Math.max(2, Math.min(5, Number(table.columns) || 2));
    const rowCount = Math.max(2, Math.min(8, Number(table.rows) || 3));
    const headers = Array.from({ length: columnCount }, (_, index) => `<th>Cột ${index + 1}</th>`).join('');
    const rows = Array.from({ length: rowCount - 1 }, () => `<tr>${Array.from({ length: columnCount }, () => '<td>Nội dung</td>').join('')}</tr>`).join('');
    insertHtml(`<div class="editor-table-wrap"><table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div><p><br /></p>`);
    setShowTableDialog(false);
  };

  const insertNote = () => {
    const title = note.title.trim() || (note.kind === 'warning' ? 'Lưu ý quan trọng' : note.kind === 'tip' ? 'Mẹo hữu ích' : 'Thông tin cần biết');
    const body = note.body.trim() || 'Nhập nội dung lưu ý tại đây.';
    insertHtml(`<aside data-note-kind="${note.kind}" class="editor-note editor-note-${note.kind}"><strong class="editor-note-title">${escapeHtml(title)}</strong><div class="editor-note-body"><p>${escapeHtml(body)}</p></div></aside><p><br /></p>`);
    setShowNoteDialog(false);
    setNote({ kind: 'note', title: 'Thông tin cần biết', body: '' });
  };

  const preventFocusLoss = (event: MouseEvent<HTMLButtonElement>) => event.preventDefault();
  return <><style jsx global>{`
    .rich-article-editor h2 { margin: 1.75rem 0 .7rem; color: #0f172a; font-size: 1.45rem; font-weight: 900; line-height: 1.25; }
    .rich-article-editor h3 { margin: 1.35rem 0 .55rem; color: #0f172a; font-size: 1.15rem; font-weight: 800; line-height: 1.35; }
    .rich-article-editor p { margin: 0 0 1rem; }
    .rich-article-editor ul { margin: 0 0 1rem 1.35rem; list-style: disc; }
    .rich-article-editor li { padding-left: .2rem; }
    .rich-article-editor blockquote { margin: 1rem 0; border-left: 4px solid #1464f4; background: #eff6ff; padding: .85rem 1rem; color: #334155; font-style: italic; }
    .rich-article-editor blockquote p { margin: 0; }
    .rich-article-editor a { color: #1464f4; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
    .rich-article-editor .editor-figure { margin: 1.5rem 0; overflow: hidden; border: 1px solid #e2e8f0; border-radius: 1rem; background: #f8fafc; }
    .rich-article-editor .editor-figure img { display: block; max-height: 520px; width: 100%; object-fit: cover; }
    .rich-article-editor .editor-figure figcaption { padding: .65rem 1rem; color: #64748b; font-size: .8rem; text-align: center; }
    .rich-article-editor .editor-table-wrap { margin: 1.25rem 0; overflow-x: auto; border: 1px solid #e2e8f0; border-radius: .85rem; }
    .rich-article-editor table { width: 100%; min-width: 440px; border-collapse: collapse; font-size: .9rem; }
    .rich-article-editor th { background: #eff6ff; color: #0f172a; font-weight: 800; }
    .rich-article-editor th, .rich-article-editor td { border-bottom: 1px solid #e2e8f0; padding: .7rem .85rem; text-align: left; }
    .rich-article-editor tr:last-child td { border-bottom: 0; }
    .rich-article-editor .editor-note { margin: 1.25rem 0; border: 1px solid #bfdbfe; border-left: 4px solid #1464f4; border-radius: .85rem; background: #eff6ff; padding: 1rem; }
    .rich-article-editor .editor-note-tip { border-color: #bbf7d0; border-left-color: #16a34a; background: #f0fdf4; }
    .rich-article-editor .editor-note-warning { border-color: #fde68a; border-left-color: #d97706; background: #fffbeb; }
    .rich-article-editor .editor-note-title { display: block; margin-bottom: .3rem; color: #0f172a; }
    .rich-article-editor .editor-note-body p { margin: 0; }
  `}</style><div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3 py-2">
      <div className="flex flex-wrap items-center gap-1" aria-label="Thanh định dạng nội dung">
        <ToolbarButton label="Tiêu đề lớn" icon={<Heading2 size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => runCommand('formatBlock', 'H2')} />
        <ToolbarButton label="Tiêu đề nhỏ" icon={<Heading3 size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => runCommand('formatBlock', 'H3')} />
        <span className="mx-1 h-6 w-px bg-slate-200" />
        <ToolbarButton label="Chữ đậm" icon={<Bold size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => runCommand('bold')} />
        <ToolbarButton label="Danh sách" icon={<List size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => runCommand('insertUnorderedList')} />
        <ToolbarButton label="Trích dẫn" icon={<Quote size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => runCommand('formatBlock', 'BLOCKQUOTE')} />
        <span className="mx-1 h-6 w-px bg-slate-200" />
        <ToolbarButton label="Chèn liên kết" icon={<Link2 size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => openDialog('link')} />
        <ToolbarButton label="Chèn ảnh" icon={<ImagePlus size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => openDialog('image')} />
        <ToolbarButton label="Chèn bảng" icon={<Table2 size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => openDialog('table')} />
        <ToolbarButton label="Khối lưu ý" icon={<Info size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => openDialog('note')} />
        <span className="mx-1 h-6 w-px bg-slate-200" />
        <ToolbarButton label="Hoàn tác" icon={<Undo2 size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => runCommand('undo')} />
        <ToolbarButton label="Làm lại" icon={<Redo2 size={18} />} disabled={disabled} onMouseDown={preventFocusLoss} onClick={() => runCommand('redo')} />
      </div>
      <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-bold">
        {([['write', 'Soạn thảo', Eye], ['split', 'Chia đôi', Eye], ['preview', 'Xem trước', Eye], ['source', 'Markdown', Code2]] as const).map(([nextMode, label, Icon]) => <button key={nextMode} type="button" onClick={() => setMode(nextMode)} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 transition ${mode === nextMode ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}><Icon size={13} /><span className="hidden sm:inline">{label}</span></button>)}
      </div>
    </div>

    {showImageDialog && <div className="border-b border-blue-100 bg-blue-50 p-4"><div className="mb-3 flex items-center justify-between"><div><p className="font-black text-slate-900">Chèn ảnh vào nội dung</p><p className="text-xs text-slate-500">Ảnh sẽ có chú thích hiển thị ngay trong bài.</p></div><button type="button" onClick={() => setShowImageDialog(false)} className="rounded-lg p-1 text-slate-500 hover:bg-white"><X size={18} /></button></div><div className="grid gap-3 md:grid-cols-3"><label className="text-xs font-bold text-slate-600">URL ảnh<input value={image.url} onChange={(event) => setImage((current) => ({ ...current, url: event.target.value }))} placeholder="https://... hoặc /uploads/..." className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-vf-blue" /></label><label className="text-xs font-bold text-slate-600">Alt text<input value={image.alt} onChange={(event) => setImage((current) => ({ ...current, alt: event.target.value }))} placeholder="Mô tả nội dung ảnh" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-vf-blue" /></label><label className="text-xs font-bold text-slate-600">Chú thích ảnh<input value={image.caption} onChange={(event) => setImage((current) => ({ ...current, caption: event.target.value }))} placeholder="Nguồn hoặc ý nghĩa của ảnh" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-vf-blue" /></label></div><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-bold text-vf-blue hover:bg-blue-50 disabled:opacity-60"><Upload size={16} />{uploading ? 'Đang tải ảnh...' : 'Tải ảnh từ máy'}</button><button type="button" onClick={insertImage} disabled={!safeUrl(image.url)} className="rounded-lg bg-vf-blue px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Chèn vào bài</button></div></div>}

    {showLinkDialog && <div className="border-b border-blue-100 bg-blue-50 p-4"><div className="mb-3 flex items-center justify-between"><p className="font-black text-slate-900">Chèn liên kết</p><button type="button" onClick={() => setShowLinkDialog(false)} className="rounded-lg p-1 text-slate-500 hover:bg-white"><X size={18} /></button></div><div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]"><label className="text-xs font-bold text-slate-600">Nhãn hiển thị<input value={link.label} onChange={(event) => setLink((current) => ({ ...current, label: event.target.value }))} placeholder="Ví dụ: Xem xe phù hợp" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-vf-blue" /></label><label className="text-xs font-bold text-slate-600">Đường dẫn<input value={link.url} onChange={(event) => setLink((current) => ({ ...current, url: event.target.value }))} placeholder="https://... hoặc /xe-moi" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-vf-blue" /></label><button type="button" onClick={insertLink} disabled={!safeUrl(link.url)} className="self-end rounded-lg bg-vf-blue px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Chèn link</button></div></div>}

    {showTableDialog && <div className="border-b border-blue-100 bg-blue-50 p-4"><div className="mb-3 flex items-center justify-between"><p className="font-black text-slate-900">Chèn bảng so sánh</p><button type="button" onClick={() => setShowTableDialog(false)} className="rounded-lg p-1 text-slate-500 hover:bg-white"><X size={18} /></button></div><div className="flex flex-wrap items-end gap-3"><label className="text-xs font-bold text-slate-600">Số cột<input type="number" min="2" max="5" value={table.columns} onChange={(event) => setTable((current) => ({ ...current, columns: Number(event.target.value) }))} className="mt-1.5 block w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal" /></label><label className="text-xs font-bold text-slate-600">Số hàng<input type="number" min="2" max="8" value={table.rows} onChange={(event) => setTable((current) => ({ ...current, rows: Number(event.target.value) }))} className="mt-1.5 block w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal" /></label><button type="button" onClick={insertTable} className="rounded-lg bg-vf-blue px-4 py-2 text-sm font-bold text-white">Chèn bảng</button></div></div>}

    {showNoteDialog && <div className="border-b border-blue-100 bg-blue-50 p-4"><div className="mb-3 flex items-center justify-between"><p className="font-black text-slate-900">Chèn khối lưu ý</p><button type="button" onClick={() => setShowNoteDialog(false)} className="rounded-lg p-1 text-slate-500 hover:bg-white"><X size={18} /></button></div><div className="grid gap-3 md:grid-cols-[160px_1fr_1fr_auto]"><div className="text-xs font-bold text-slate-600">Loại<Select<NoteKind> size="sm" aria-label="Loại khối lưu ý" className="mt-1.5" value={note.kind} onChange={(kind) => setNote((current) => ({ ...current, kind }))} options={[{ value: 'note', label: 'Thông tin' }, { value: 'tip', label: 'Mẹo hay' }, { value: 'warning', label: 'Lưu ý' }]} /></div><label className="text-xs font-bold text-slate-600">Tiêu đề<input value={note.title} onChange={(event) => setNote((current) => ({ ...current, title: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-vf-blue" /></label><label className="text-xs font-bold text-slate-600">Nội dung<input value={note.body} onChange={(event) => setNote((current) => ({ ...current, body: event.target.value }))} placeholder="Nhập lưu ý ngắn gọn" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-vf-blue" /></label><button type="button" onClick={insertNote} className="self-end rounded-lg bg-vf-blue px-4 py-2 text-sm font-bold text-white">Chèn khối</button></div></div>}

    <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadInlineImage(file); event.target.value = ''; }} />

    {mode === 'source' ? <textarea value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} rows={20} className="block min-h-[460px] w-full resize-y border-0 px-5 py-4 font-mono text-sm leading-7 text-slate-700 outline-none focus:ring-2 focus:ring-inset focus:ring-vf-blue" placeholder="Nội dung Markdown..." /> : <div className={mode === 'split' ? 'grid xl:grid-cols-2' : ''}>
      {(mode === 'write' || mode === 'split') && <div className={mode === 'split' ? 'border-b border-slate-200 xl:border-b-0 xl:border-r' : ''}><div className="border-b border-slate-100 px-5 py-2 text-xs font-bold text-slate-400">SOẠN THẢO TRỰC QUAN</div><div ref={editorRef} contentEditable={!disabled} suppressContentEditableWarning onFocus={saveSelection} onKeyUp={saveSelection} onMouseUp={saveSelection} onInput={syncFromEditor} data-placeholder="Bắt đầu viết bài. Chọn văn bản rồi dùng thanh công cụ để định dạng." className="rich-article-editor min-h-[460px] px-5 py-5 text-[15px] leading-7 text-slate-700 outline-none empty:before:pointer-events-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400" /></div>}
      {(mode === 'preview' || mode === 'split') && <div className="bg-slate-50"><div className="border-b border-slate-200 px-5 py-2 text-xs font-bold text-slate-400">XEM TRƯỚC TRANG BÀI VIẾT</div><div className="min-h-[460px] p-5">{value.trim() ? <ArticleContent content={value} preview /> : <p className="text-sm text-slate-400">Nội dung xem trước sẽ xuất hiện tại đây.</p>}</div></div>}
    </div>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500"><span>Soạn trực quan; Markdown chỉ là chế độ nâng cao khi cần.</span><span>{wordCount} từ · khoảng {Math.max(1, Math.ceil(wordCount / 220))} phút đọc</span></div>
  </div></>;
}
