import type { Metadata } from 'next';
import StoreCart from '@/components/store/StoreCart';
export const metadata: Metadata = { title: 'Giỏ hàng' };
export default function CartPage() { return <main className="site-container py-8 sm:py-12"><StoreCart /></main>; }
