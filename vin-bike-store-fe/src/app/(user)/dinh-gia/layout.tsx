import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Định giá xe cũ VinFast',
  description: 'Gửi thông tin và ảnh xe VinFast để Xe Điện Phương Anh trao đổi về tình trạng xe, giấy tờ và phương án thu cũ đổi mới.',
  alternates: { canonical: '/dinh-gia' },
};

export default function DinhGiaLayout({ children }: { children: ReactNode }) {
  return children;
}
