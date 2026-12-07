export function colorKey(name: string): string {
  return name.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const trimString = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
