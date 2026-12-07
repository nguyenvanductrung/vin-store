import type { Metadata } from 'next';
import StoreOrderDetail from '@/components/store/StoreOrderDetail';
export const metadata: Metadata = { title: 'Chi tiết đơn hàng' };
export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <main className="site-container py-8 sm:py-12"><StoreOrderDetail id={id} /></main>; }
