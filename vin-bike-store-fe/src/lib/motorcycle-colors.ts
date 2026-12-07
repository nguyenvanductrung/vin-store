import type { Motorcycle, MotorcycleColor } from './catalog-types';

export type MotorcycleColorOption = Pick<MotorcycleColor, 'id' | 'color_name' | 'hex_code' | 'image'>;

export function getMotorcycleColorOptions(motorcycle: Pick<Motorcycle, 'type' | 'colors' | 'base_motorcycle'>): MotorcycleColorOption[] {
  if (motorcycle.type !== 'new') return [];
  if (motorcycle.colors?.length) {
    const active = motorcycle.colors.filter((color) => color.is_active !== false && color.is_discontinued !== true);
    return active.length === motorcycle.colors.length ? motorcycle.colors : active;
  }
  return (motorcycle.base_motorcycle?.colors ?? []).filter((color) => color.is_active)
    .slice().sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export function getMotorcycleDefaultColorIndex(motorcycle: Pick<Motorcycle, 'color' | 'images'>, colors: MotorcycleColorOption[]) {
  const named = colors.findIndex((color) => colorKey(color.color_name) === colorKey(motorcycle.color || ''));
  if (named >= 0) return named;
  const pictured = colors.findIndex((color) => color.image && motorcycle.images?.includes(color.image));
  return Math.max(0, pictured);
}

export function colorKey(name: string): string {
  return name.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function colorErrors(colors: { color_name: string; hex_code: string }[]): string[] {
  const counts = new Map<string, number>();
  colors.forEach((color) => { const key = colorKey(color.color_name); counts.set(key, (counts.get(key) ?? 0) + 1); });
  return colors.map((color) => {
    const key = colorKey(color.color_name);
    if (!key) return 'Nhập tên màu hợp lệ.';
    if (color.color_name.trim().length > 100) return 'Tên màu tối đa 100 ký tự.';
    if ((counts.get(key) ?? 0) > 1) return 'Tên màu bị trùng trong danh sách.';
    if (!/^#[0-9a-fA-F]{6}$/.test(color.hex_code)) return 'Mã màu phải có dạng #RRGGBB.';
    return '';
  });
}
