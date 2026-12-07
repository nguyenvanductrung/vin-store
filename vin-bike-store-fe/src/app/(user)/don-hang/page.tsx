import type { Metadata } from 'next';
import StoreOrders from '@/components/store/StoreOrders';
export const metadata: Metadata = { title: 'Đơn hàng của tôi' };
export default function OrdersPage() { return <main className="site-container py-8 sm:py-12"><StoreOrders /></main>; }
