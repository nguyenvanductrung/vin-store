import { describe, expect, it } from 'vitest';
import { getMotorcycleColorOptions, getMotorcycleDefaultColorIndex } from '../../vin-bike-store-fe/src/lib/motorcycle-colors';
import type { Motorcycle } from '../../vin-bike-store-fe/src/lib/catalog-types';

const baseColors = [
  { id: 1, color_name: 'Đỏ', color_key: 'do', hex_code: '#FF0000', image: '/red.webp', sort_order: 1, is_active: true },
  { id: 2, color_name: 'Trắng', color_key: 'trang', hex_code: '#FFFFFF', image: '/white.webp', sort_order: 0, is_active: true },
  { id: 3, color_name: 'Đen', color_key: 'den', hex_code: '#000000', sort_order: 2, is_active: false },
];
const bike = { type: 'new', color: 'Trắng', colors: [], images: ['/white.webp'], price: 24100000,
  base_motorcycle: { id: 1, name: 'VinFast Evo', slug: 'vinfast-evo', colors: baseColors },
} as unknown as Motorcycle;

describe('Public motorcycle color choices', () => {
  it('shows active model colors in configured order when a listing has no priced variants', () => {
    const choices = getMotorcycleColorOptions(bike);
    expect(choices.map((color) => color.color_name)).toEqual(['Trắng', 'Đỏ']);
    expect(choices.every((color) => !('price' in color))).toBe(true);
    expect(bike.price).toBe(24100000);
  });
  it('keeps listing variants authoritative, including archived model colors already saved in a listing', () => {
    const variants = [{ color_name: 'Đen', hex_code: '#000000', price: 25000000 }];
    expect(getMotorcycleColorOptions({ ...bike, colors: variants })).toBe(variants);
  });
  it('never offers model colors for a used motorcycle', () => {
    expect(getMotorcycleColorOptions({ ...bike, type: 'old' })).toEqual([]);
  });
  it('defaults to the saved color or matching cover image', () => {
    const choices = getMotorcycleColorOptions(bike);
    expect(getMotorcycleDefaultColorIndex({ color: ' đỏ ', images: [] }, choices)).toBe(1);
    expect(getMotorcycleDefaultColorIndex({ color: 'Đang cập nhật', images: ['/red.webp'] }, choices)).toBe(1);
    expect(getMotorcycleDefaultColorIndex({ color: '', images: [] }, [])).toBe(0);
  });
});
