"use client";

import { MessageCircle, Phone, MapPin, X } from '@/components/icons';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStoreConfig } from '@/providers/StoreConfigProvider';

export default function FloatingContact() {
  const shop = useStoreConfig();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!contactRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (pathname === '/dinh-gia' || pathname.startsWith('/chi-tiet/')) return null;

  return (
    <div ref={contactRef} className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen && (
        <div id="quick-contact-panel" className="w-[min(14rem,calc(100vw-2rem))] animate-fade-in-up overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/20">
          <p className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-wider text-slate-400">Liên hệ nhanh</p>
          {shop.phone && (
            <a href={shop.phoneHref} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-orange-50 hover:text-orange-600">
              <span className="flex size-9 items-center justify-center rounded-full bg-orange-100 text-orange-600"><Phone size={16} /></span>
              Gọi {shop.phone}
            </a>
          )}
          {shop.facebookUrl && <a href={shop.facebookUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-blue-50 hover:text-[#1877F2]">
            <span className="flex size-9 items-center justify-center rounded-full bg-blue-100 text-[#1877F2]">
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
            </span>
            Nhắn Facebook
          </a>}
          {shop.zaloUrl && (
            <a href={shop.zaloUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-blue-50 hover:text-[#0068FF]">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#0068FF] text-[10px] font-black text-white">Zalo</span>
              Nhắn Zalo
            </a>
          )}
          {shop.address && (
            <a href={shop.mapUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-sky-50 hover:text-sky-600">
              <span className="flex size-9 items-center justify-center rounded-full bg-sky-100 text-sky-600"><MapPin size={17} /></span>
              Xem chỉ đường
            </a>
          )}
        </div>
      )}
      <button type="button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen} aria-controls="quick-contact-panel" aria-label={isOpen ? 'Đóng liên hệ nhanh' : 'Mở liên hệ nhanh'} className="group relative flex size-12 items-center justify-center rounded-full bg-vf-blue text-white shadow-xl shadow-blue-600/35 transition hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-vf-blue/25 sm:size-14">
        {!isOpen && <span className="absolute inset-0 rounded-full border border-white/50 animate-ping opacity-30" />}
        {isOpen ? <X size={24} /> : <MessageCircle size={25} />}
        <span className="pointer-events-none absolute right-[calc(100%+12px)] hidden whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold opacity-0 shadow-lg transition group-hover:opacity-100 sm:block">Liên hệ nhanh</span>
      </button>
    </div>
  );
}
