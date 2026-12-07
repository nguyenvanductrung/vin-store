"use client";

import { Check, Copy, Share2 } from '@/components/icons';
import { useState } from 'react';

export function ShareActions({ title }: { title: string }) {
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    setMessage('');
    setCopied(false);
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        setMessage('Đã mở bảng chia sẻ.');
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setMessage('Đã sao chép liên kết bài viết.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setMessage('Không thể sao chép tự động. Bạn có thể sao chép liên kết trên thanh địa chỉ.');
    }
  };

  return <div className="inline-flex flex-col items-start gap-1.5">
    <button type="button" onClick={() => void share()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-700 shadow-sm transition-colors duration-150 hover:border-vf-blue hover:text-vf-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue">
      {copied ? <Check size={16} aria-hidden="true" /> : message.startsWith('Không thể') ? <Copy size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}{copied ? 'Đã sao chép' : 'Chia sẻ'}
    </button>
    {message && <span role="status" aria-live="polite" className="max-w-64 text-xs leading-5 text-slate-600">{message}</span>}
  </div>;
}
