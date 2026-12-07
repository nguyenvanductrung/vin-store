"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { name: 'Trang chủ', href: '/' },
  { name: 'Xe mới', href: '/xe-moi' },
  { name: 'Xe lướt', href: '/xe-cu' },
  { name: 'Thu cũ', href: '/dinh-gia' },
  { name: 'Phụ kiện', href: '/phu-kien' },
  { name: 'Tin tức', href: '/tin-tuc' },
  { name: 'Giỏ hàng', href: '/gio-hang' },
  { name: 'Tài khoản', href: '/tai-khoan' },
];

export default function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Danh mục chính" className="hidden items-center gap-5 font-bold text-[13px] xl:flex xl:gap-7">
      {navItems.map((item) => {
        const isActive = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return <Link
          key={item.href}
          href={item.href}
          aria-current={isActive ? 'page' : undefined}
          className={`group relative rounded-sm py-3 transition-colors ${isActive ? 'text-vf-blue' : 'text-slate-600 hover:text-vf-dark'} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue`}
        >
          {item.name}
          <span aria-hidden="true" className={`absolute bottom-1 left-0 h-0.5 bg-vf-blue transition-[width] duration-150 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
        </Link>;
      })}
    </nav>
  );
}
