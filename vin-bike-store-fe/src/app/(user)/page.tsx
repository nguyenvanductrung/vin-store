import type { Metadata } from 'next';
import HomePageClient from './HomePageClient';

const description = 'Khám phá xe điện lướt, xe mới và dịch vụ thu cũ đổi mới tại Xe Điện Phương Anh, Nghệ An.';

export const metadata: Metadata = {
  title: 'Xe máy điện VinFast tại Nghệ An',
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', title: 'Xe máy điện VinFast tại Nghệ An', description, url: '/' },
};

export default function HomePage() {
  return <HomePageClient />;
}
