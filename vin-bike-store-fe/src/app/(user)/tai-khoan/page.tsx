import type { Metadata } from 'next';
import CustomerProfile from '@/components/store/CustomerProfile';
export const metadata: Metadata = { title: 'Hồ sơ khách hàng' };
export default function AccountPage() { return <main className="site-container py-8 sm:py-12"><CustomerProfile /></main>; }
