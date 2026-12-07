import type { Metadata } from 'next';
import MotorcycleCatalog from '@/components/catalog/MotorcycleCatalog';

export const metadata: Metadata = {
  title: 'Xe điện đã qua sử dụng',
  description: 'Xem xe máy điện VinFast đã qua sử dụng đang có tại Xe Điện Phương Anh, với giá, số km và tình trạng theo dữ liệu cửa hàng.',
  alternates: { canonical: '/xe-cu' },
};

export default function XeCuPage() {
  return <MotorcycleCatalog type="old" />;
}
