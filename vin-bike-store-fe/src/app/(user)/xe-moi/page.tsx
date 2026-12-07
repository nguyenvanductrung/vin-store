import type { Metadata } from 'next';
import MotorcycleCatalog from '@/components/catalog/MotorcycleCatalog';

export const metadata: Metadata = {
  title: 'Xe máy điện mới',
  description: 'Xem xe máy điện VinFast mới đang được Xe Điện Phương Anh đăng bán, gồm giá và thông tin màu xe.',
  alternates: { canonical: '/xe-moi' },
};

export default function XeMoiPage() {
  return <MotorcycleCatalog type="new" />;
}
