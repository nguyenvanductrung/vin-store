import type { Metadata } from 'next';
import CustomerNotifications from '@/components/store/CustomerNotifications';
export const metadata: Metadata = { title: 'Thông báo' };
export default function NotificationsPage() { return <main className="site-container py-8 sm:py-12"><CustomerNotifications /></main>; }
