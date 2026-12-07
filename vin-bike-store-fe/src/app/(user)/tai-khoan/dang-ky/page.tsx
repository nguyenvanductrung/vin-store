import type { Metadata } from 'next';
import { CustomerRegisterForm } from '@/components/store/CustomerAuthForm';
export const metadata: Metadata = { title: 'Đăng ký tài khoản' };
export default function RegisterPage() { return <main className="site-container py-10 sm:py-16"><section className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><p className="text-xs font-black uppercase tracking-wider text-vf-blue">Tài khoản VinStore</p><h1 className="mb-6 mt-2 text-3xl font-black">Tạo tài khoản</h1><CustomerRegisterForm /></section></main>; }
