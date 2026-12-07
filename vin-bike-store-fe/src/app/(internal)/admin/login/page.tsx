"use client";

import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from '@/components/icons';
import { apiFetch } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, Field } from '@/components/admin/kit';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        setError(res.status === 401 ? 'Tên đăng nhập hoặc mật khẩu không đúng.' : 'Không thể đăng nhập lúc này. Vui lòng thử lại.');
        return;
      }
      const data = await res.json() as { access_token: string };
      localStorage.setItem('admin_token', data.access_token);
      router.push('/admin/dashboard');
    } catch {
      setError('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="relative hidden w-[44%] overflow-hidden bg-slate-900 lg:block">
        <div aria-hidden="true" className="absolute -left-24 -top-24 size-[28rem] rounded-full bg-vf-blue/40 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 right-0 size-[24rem] rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-v2.png" alt="" className="h-10 w-auto rounded-md bg-white/95 p-1" />
            <span className="text-sm font-semibold">Xe Điện Phương Anh</span>
          </div>
          <div>
            <p className="text-3xl font-bold leading-tight tracking-tight">Quản lý cửa hàng<br />ở một nơi duy nhất.</p>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">Kho xe mới và xe cũ, phụ kiện, yêu cầu định giá từ khách hàng và nội dung website.</p>
          </div>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} Xe Điện Phương Anh</p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-v2.png" alt="Xe Điện Phương Anh" className="h-10 w-auto" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Đăng nhập</h1>
          <p className="mt-1 text-sm text-slate-500">Dành cho quản trị viên cửa hàng.</p>

          <form className="mt-8 space-y-5" onSubmit={handleLogin}>
            {error && <Alert>{error}</Alert>}
            <Field label="Tên đăng nhập" htmlFor="login-username">
              <Input id="login-username" autoComplete="username" autoFocus required value={username} onChange={(e) => setUsername(e.target.value)} className="h-11" />
            </Field>
            <Field label="Mật khẩu" htmlFor="login-password">
              <div className="relative">
                <Input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 pr-11" />
                <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 hover:text-slate-700">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>
            <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
              {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
