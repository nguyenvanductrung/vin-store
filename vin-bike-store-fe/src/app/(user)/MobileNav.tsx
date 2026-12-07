"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from '@/components/icons';

const navItems = [
  { name: 'Trang chủ', href: '/' },
  { name: 'Xe Mới', href: '/xe-moi' },
  { name: 'Xe Lướt', href: '/xe-cu' },
  { name: 'Thu Cũ', href: '/dinh-gia' },
  { name: 'Phụ Kiện', href: '/phu-kien' },
  { name: 'Tin Tức', href: '/tin-tuc' },
  { name: 'Đặt lịch tư vấn / lái thử', href: '/dat-lich' },
  { name: 'Giỏ hàng', href: '/gio-hang' },
  { name: 'Tài khoản', href: '/tai-khoan' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const lastLinkRef = useRef<HTMLAnchorElement>(null);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
      }

      if (event.key === 'Tab') {
        if (event.shiftKey && document.activeElement === firstLinkRef.current) {
          event.preventDefault();
          lastLinkRef.current?.focus();
        } else if (!event.shiftKey && document.activeElement === lastLinkRef.current) {
          event.preventDefault();
          firstLinkRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeMenu, isOpen]);

  return (
    <div className="xl:hidden">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Đóng danh mục' : 'Mở danh mục'}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        tabIndex={isOpen ? -1 : 0}
        className="relative z-[60] flex size-11 items-center justify-center rounded-full text-gray-900 transition hover:bg-slate-100 hover:text-vf-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-vf-blue focus-visible:ring-offset-2 xl:hidden"
      >
        {isOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      <button
        type="button"
        tabIndex={-1}
        aria-label="Đóng danh mục"
        className={`fixed inset-x-0 bottom-0 top-20 z-40 bg-slate-950/45 transition-opacity duration-200 xl:hidden ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onKeyDown={(event) => event.key === 'Escape' && closeMenu()}
        onClick={closeMenu}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Danh mục chính"
        aria-hidden={!isOpen}
        className={`fixed inset-x-0 bottom-0 top-20 z-50 origin-top overflow-y-auto border-t border-slate-100 bg-white shadow-2xl transition-[opacity,transform,visibility] duration-200 ease-out xl:hidden ${
          isOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        <nav
          id="mobile-navigation"
          aria-label="Danh mục chính"
          aria-hidden={!isOpen}
          className="mx-auto max-w-[600px] px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-4 sm:px-8"
        >
          {navItems.map((item) => {
            const isActive = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                ref={
                  item.href === navItems[0].href
                    ? firstLinkRef
                    : item.href === navItems[navItems.length - 1].href
                      ? lastLinkRef
                      : undefined
                }
                href={item.href}
                onClick={() => setIsOpen(false)}
                tabIndex={isOpen ? 0 : -1}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-14 items-center justify-between rounded-xl px-4 text-base font-extrabold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-vf-blue ${
                  isActive ? 'text-vf-blue' : 'text-slate-700 hover:text-vf-blue'
                }`}
              >
                {item.name}
                {isActive && <span aria-hidden="true" className="size-2 rounded-full bg-vf-blue" />}
              </Link>
            );
          })}
          <div className="mt-5 border-t border-slate-100 pt-5 text-sm leading-6 text-slate-500">
            Chọn mẫu xe, xem giá và nhắn cửa hàng để xác nhận tình trạng.
          </div>
        </nav>
      </div>
    </div>
  );
}
