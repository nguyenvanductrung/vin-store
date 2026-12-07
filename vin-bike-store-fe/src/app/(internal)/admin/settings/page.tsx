"use client";

import { type FormEvent, useEffect, useState } from 'react';
import { Save } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import { Input, Textarea } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, Card, Field, PageHeader, PageLoader } from '@/components/admin/kit';
import { readError, useToast } from '@/components/admin/feedback';

type Config = { phone: string; zaloUrl: string; facebookUrl: string; address: string };
const emptyConfig: Config = { phone: '', zaloUrl: '', facebookUrl: '', address: '' };

export default function SettingsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [values, setValues] = useState<Config>(emptyConfig);
  const [saved, setSaved] = useState<Config>(emptyConfig);

  useEffect(() => {
    let active = true;
    adminFetch('/store-config')
      .then(async (res) => {
        if (!res.ok) throw new Error(await readError(res, 'Không thể tải cấu hình cửa hàng.'));
        const data = await res.json() as Partial<Record<keyof Config, string | null>>;
        const next: Config = { phone: data.phone || '', zaloUrl: data.zaloUrl || '', facebookUrl: data.facebookUrl || '', address: data.address || '' };
        if (!active) return;
        setSaved(next);
        setValues(next);
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Lỗi kết nối máy chủ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const set = (key: keyof Config) => (event: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: event.target.value }));
  const dirty = (Object.keys(values) as (keyof Config)[]).some((k) => values[k] !== saved[k]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await adminFetch('/store-config/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: values.phone || null,
          zaloUrl: values.zaloUrl || null,
          facebookUrl: values.facebookUrl || null,
          address: values.address || null,
        }),
      });
      if (!res.ok) throw new Error(await readError(res, 'Lưu cấu hình thất bại.'));
      setSaved(values);
      toast.success('Đã lưu cấu hình', 'Thay đổi đã áp dụng cho website.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Lưu cấu hình thất bại.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl">
      <PageHeader
        title="Cấu hình cửa hàng"
        description="Thông tin liên hệ hiển thị trên toàn bộ website: nút gọi, Zalo, Facebook và chân trang."
        actions={<Button type="submit" variant="primary" isLoading={saving} disabled={!dirty}>{!saving && <Save size={16} />} Lưu thay đổi</Button>}
      />

      {error && <Alert className="mb-6" onDismiss={() => setError('')}>{error}</Alert>}

      <div className="space-y-6">
        <Card title="Liên hệ" description="Khách bấm các nút này để gọi hoặc nhắn tin cho cửa hàng.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Số điện thoại / Zalo" htmlFor="s-phone" hint="Dùng cho các nút gọi điện." className="sm:col-span-2">
              <Input id="s-phone" type="tel" value={values.phone} onChange={set('phone')} placeholder="Nhập số điện thoại demo" />
            </Field>
            <Field label="Link Zalo" htmlFor="s-zalo" hint="Để trống sẽ ẩn nút Zalo.">
              <Input id="s-zalo" type="url" value={values.zaloUrl} onChange={set('zaloUrl')} placeholder="Link Zalo của cửa hàng demo" />
            </Field>
            <Field label="Fanpage Facebook" htmlFor="s-fb" hint="Để trống sẽ ẩn biểu tượng Facebook.">
              <Input id="s-fb" type="url" value={values.facebookUrl} onChange={set('facebookUrl')} placeholder="https://facebook.com/…" />
            </Field>
          </div>
        </Card>

        <Card title="Địa chỉ" description="Hiển thị ở chân trang và trang liên hệ.">
          <Field label="Địa chỉ cửa hàng" htmlFor="s-address">
            <Textarea id="s-address" rows={3} value={values.address} onChange={set('address')} placeholder="Nhập địa chỉ demo nếu cần" />
          </Field>
        </Card>
      </div>

      {dirty && (
        <div className="sticky bottom-4 mt-6 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
          <p className="text-sm text-slate-600">Bạn có thay đổi chưa lưu.</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setValues(saved)} disabled={saving}>Hoàn tác</Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saving}>Lưu</Button>
          </div>
        </div>
      )}
    </form>
  );
}
