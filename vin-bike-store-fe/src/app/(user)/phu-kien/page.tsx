import type { Metadata } from 'next';
import AccessoryCatalog from '@/components/catalog/AccessoryCatalog';

export const metadata: Metadata = {
  title: 'Phụ kiện xe điện',
  description: 'Xem phụ kiện xe điện đang được Xe Điện Phương Anh đăng bán và liên hệ cửa hàng để xác nhận giá, tình trạng.',
  alternates: { canonical: '/phu-kien' },
};

export default function PhuKienPage() {
  return <AccessoryCatalog />;
}
