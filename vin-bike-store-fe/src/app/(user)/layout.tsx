import Link from 'next/link';
import Image from 'next/image';
import { ReactNode } from 'react';
import { Clock3, Phone, MapPin } from '@/components/icons';
import HeaderNav from './HeaderNav';
import MobileNav from './MobileNav';
import FloatingContact from './FloatingContact';
import ClarityAnalytics from '@/components/analytics/ClarityAnalytics';
import { StoreConfigProvider } from '@/providers/StoreConfigProvider';
import { getApiUrl } from '@/lib/api';
import type { Metadata } from 'next';
import '../globals.css';
import { resolveStoreConfig, shop, type StoreConfig } from '@/config/shop';

const metadataBrandName = shop.name;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: metadataBrandName, template: `%s | ${metadataBrandName}` },
  description: shop.description,
  openGraph: { type: 'website', locale: 'vi_VN', siteName: metadataBrandName, description: shop.description },
};

async function getStoreConfig() {
  try {
    const res = await fetch(`${getApiUrl()}/store-config`, { next: { revalidate: 60 } });
    if (!res.ok) return {};
    const payload = await res.json() as Partial<StoreConfig> & { data?: Partial<StoreConfig> };
    return payload.data ?? payload;
  } catch {
    return {};
  }
}

export default async function UserLayout({ children }: { children: ReactNode }) {
  const config = resolveStoreConfig(await getStoreConfig());

  return (
    <html lang="vi" data-scroll-behavior="smooth">
      <body className="antialiased">
        <ClarityAnalytics />
        <StoreConfigProvider config={config}>
          <div className="min-h-screen flex flex-col font-sans bg-background text-foreground selection:bg-vf-blue selection:text-white">
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
          <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
            <Link href="/" aria-label="Phương Anh Xe Điện — Trang chủ" className="flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vf-blue">
              <Image src="/logo-v2.png" alt="Phương Anh Xe Điện" width={180} height={90} className="h-16 w-32 object-contain sm:h-20 sm:w-40" priority />
            </Link>
            <HeaderNav />
            <div className="flex shrink-0 items-center gap-2">
              {config.phone && <>
                <a href={config.phoneHref} aria-label={`Gọi ${config.phone}`} className="inline-flex size-11 items-center justify-center rounded-full bg-blue-50 text-vf-blue transition hover:bg-vf-blue hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue lg:hidden">
                  <Phone size={19} aria-hidden="true" />
                </a>
                <a href={config.phoneHref} className="hidden min-h-11 items-center gap-2 rounded-full bg-vf-blue px-5 text-sm font-extrabold text-white transition hover:bg-vf-blue-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vf-blue lg:inline-flex">
                  <Phone size={16} aria-hidden="true" />
                  <span>{config.phone}</span>
                </a>
              </>}
              <MobileNav />
            </div>
          </div>
        </header>

        <main className="flex-1 bg-background">
          {children}
        </main>

        <FloatingContact />

        <footer className="bg-slate-950 text-slate-400 py-20 mt-0 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-vf-blue/5 rounded-full blur-[120px] pointer-events-none"></div>

          <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative z-10">
            <div className="space-y-6">
              <h3 className="text-2xl font-extrabold text-white uppercase tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">{config.name}</h3>
              <p className="text-sm leading-relaxed">{config.description}</p>
              {config.address && <div className="flex items-start gap-3 text-sm">
                  <MapPin size={18} className="text-vf-blue mt-0.5 shrink-0" />
                  <a href={config.mapUrl} target="_blank" rel="noreferrer" className="transition hover:text-white">{config.address}</a>
              </div>}
              {config.openingHours && <div className="flex items-center gap-3 text-sm">
                <Clock3 size={18} className="text-vf-blue shrink-0" />
                <span>{config.openingHours}</span>
              </div>}
            </div>

            <div>
              <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest">Sản Phẩm</h3>
              <ul className="space-y-4 text-sm font-light">
                <li><Link href="/xe-moi" className="hover:text-vf-blue transition-colors">Xe máy điện mới</Link></li>
                <li><Link href="/xe-cu" className="hover:text-vf-blue transition-colors">Xe cũ lướt</Link></li>
                <li><Link href="/phu-kien" className="hover:text-vf-blue transition-colors">Phụ kiện & Đồ chơi</Link></li>
                <li><Link href="/tin-tuc" className="hover:text-vf-blue transition-colors">Tin tức & Hướng dẫn</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest">Dịch Vụ Hậu Mãi</h3>
              <ul className="space-y-4 text-sm font-light">
                <li><Link href="/dinh-gia" className="hover:text-vf-blue transition-colors">Định giá xe cũ</Link></li>
                <li><a href="https://vinfastauto.com/vn_vi/chinh-sach-bao-hanh-xe-may-dien" target="_blank" rel="noreferrer" className="hover:text-vf-blue transition-colors">Thông tin bảo hành</a></li>
                <li><a href="https://vinfastauto.com/vn_vi/tim-kiem-showroom-tram-sac" target="_blank" rel="noreferrer" className="hover:text-vf-blue transition-colors">Tìm trung tâm dịch vụ VinFast</a></li>
                <li><a href="https://vinfastauto.com/vn_vi/tai-lieu-xe-may-dien" target="_blank" rel="noreferrer" className="hover:text-vf-blue transition-colors">Hướng dẫn sử dụng xe</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest">Kết Nối</h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  {config.facebookUrl && (
                    <a href={config.facebookUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full dark-glass-panel flex items-center justify-center text-white hover:border-vf-blue hover:text-vf-blue transition-all hover:-translate-y-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                    </a>
                  )}
                  {config.zaloUrl && (
                    <a href={config.zaloUrl} target="_blank" rel="noreferrer" aria-label="Nhắn Zalo" className="w-12 h-12 rounded-full dark-glass-panel flex items-center justify-center text-xs font-black text-white hover:border-[#0068FF] hover:text-[#0068FF] transition-all hover:-translate-y-1">Zalo</a>
                  )}
                </div>
                {config.phone && (
                  <div className="pt-6 border-t border-slate-800">
                    <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Hotline</p>
                    <a href={config.phoneHref} className="text-2xl font-bold text-white hover:text-vf-blue transition-colors">
                      {config.phone}
                    </a>
                    <p className="mt-2 text-xs text-slate-500">{config.openingHours}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="max-w-[1400px] mx-auto px-6 mt-20 pt-8 border-t border-slate-900 text-xs flex flex-col md:flex-row justify-between items-center gap-4 relative z-10 font-light text-slate-500">
            <div>&copy; {new Date().getFullYear()} {config.name}.</div>
            <div className="flex gap-8 uppercase tracking-widest">
              <Link href="/chinh-sach-bao-mat" className="hover:text-white transition-colors">Quyền riêng tư</Link>
              <Link href="/dieu-khoan" className="hover:text-white transition-colors">Điều khoản</Link>
            </div>
          </div>
        </footer>
          </div>
        </StoreConfigProvider>
      </body>
    </html>
  );
}
