import type { BadgeTone } from '@/components/ui/badge';

export type ValuationStatus = 'pending' | 'reviewed' | 'contacted';
export type ValuationDocument = 'registration' | 'factory_release';

export const valuationStatus: Record<ValuationStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Chờ xử lý', tone: 'warning' },
  reviewed: { label: 'Đã xem', tone: 'info' },
  contacted: { label: 'Đã liên hệ', tone: 'success' },
};

export const valuationDocument: Record<ValuationDocument, string> = {
  registration: 'Có cà vẹt',
  factory_release: 'Phiếu xuất xưởng',
};

export type ArticleStatusKey = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export const articleStatus: Record<ArticleStatusKey, { label: string; tone: BadgeTone }> = {
  DRAFT: { label: 'Bản nháp', tone: 'warning' },
  PUBLISHED: { label: 'Đã đăng', tone: 'success' },
  ARCHIVED: { label: 'Lưu trữ', tone: 'neutral' },
};
