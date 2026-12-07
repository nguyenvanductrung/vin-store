import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Điều khoản mua bán và thu xe',
  description: 'Thông tin về xe mới, xe đã qua sử dụng, thu cũ đổi mới và liên hệ với cửa hàng Xe Điện Phương Anh.',
  alternates: { canonical: '/dieu-khoan' },
};

export default function DieuKhoanLayout({ children }: { children: ReactNode }) {
  return children;
}
