"use client";

import { use } from 'react';
import { MotorcycleForm } from '@/components/admin/MotorcycleForm';

export default function NewMotorcycleEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <MotorcycleForm kind="new" id={id} />;
}
