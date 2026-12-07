const segmentLabels: Record<string, string> = {
  'cao cap': 'Cao cấp',
  'pho thong': 'Phổ thông',
  'trung cap': 'Trung cấp',
};

function normalizeSegment(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLocaleLowerCase('vi').replace(/\s+/g, ' ').trim();
}

export function formatSegmentLabel(value: string | null | undefined) {
  const segment = value?.trim();
  if (!segment) return '';
  return segmentLabels[normalizeSegment(segment)] || segment;
}
