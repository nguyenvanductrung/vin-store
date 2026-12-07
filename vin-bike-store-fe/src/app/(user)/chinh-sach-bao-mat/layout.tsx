import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Chính sách quyền riêng tư',
  description: 'Cách Xe Điện Phương Anh tiếp nhận và sử dụng thông tin khách gửi qua website.',
  alternates: { canonical: '/chinh-sach-bao-mat' },
};

export default function ChinhSachBaoMatLayout({ children }: { children: ReactNode }) {
  return children;
}
