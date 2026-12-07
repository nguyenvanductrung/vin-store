"use client";

import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from '@/components/icons';
import { adminFetch } from '@/lib/api';
import { Button, ButtonLink } from '@/components/ui/button';
import { Alert, Card, PageHeader } from '@/components/admin/kit';
import { readError, useToast } from '@/components/admin/feedback';
import { AccessoryFields, accessoryPayload, emptyAccessory, type AccessoryValues } from '@/components/admin/AccessoryFields';

export default function NewAccessoryPage() {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState<AccessoryValues>(emptyAccessory);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (uploading) return;
    setSaving(true);
    setError('');
    try {
      const res = await adminFetch('/admin/accessories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(accessoryPayload(values)),
      });
      if (!res.ok) throw new Error(await readError(res, 'Không thể lưu phụ kiện.'));
      toast.success('Đã thêm phụ kiện', values.name);
      router.push('/admin/accessories');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Không thể lưu phụ kiện.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl">
      <PageHeader
        title="Thêm phụ kiện"
        backHref="/admin/accessories"
        backLabel="Phụ kiện"
        actions={
          <>
            <ButtonLink href="/admin/accessories" variant="secondary">Hủy</ButtonLink>
            <Button type="submit" variant="primary" isLoading={saving} disabled={uploading}>{!saving && <Save size={16} />} Lưu phụ kiện</Button>
          </>
        }
      />
      {error && <Alert className="mb-6" onDismiss={() => setError('')}>{error}</Alert>}
      <Card title="Thông tin phụ kiện">
        <AccessoryFields values={values} onChange={(patch) => setValues((v) => ({ ...v, ...patch }))} onUploadingChange={setUploading} />
      </Card>
    </form>
  );
}
