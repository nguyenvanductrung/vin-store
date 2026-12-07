import type { Metadata } from 'next';
import AppointmentRequestForm from '@/components/store/AppointmentRequestForm';
export const metadata: Metadata = { title: 'Đặt lịch tư vấn và lái thử' };
export default function AppointmentPage() { return <main className="site-container py-8 sm:py-12"><div className="mx-auto max-w-3xl"><AppointmentRequestForm /></div></main>; }
