import { describe, expect, it } from 'vitest';
import catalog from './data/vinfast-colors.json';
import { VINFAST_CATALOG } from './vinfast-catalog';
import { colorKey } from '../src/common/color';

describe('Verified VinFast color data', () => {
  it('covers every catalog model with unique named colors and source URLs', () => {
    expect(catalog.models.map((model) => model.slug).sort()).toEqual(VINFAST_CATALOG.map((model) => `vinfast-${model.slug}`).sort());
    for (const model of catalog.models) {
      expect(model.source_url).toMatch(/^https:\/\/vinfastauto\.com\/vn_vi\//);
      expect(model.colors.length).toBeGreaterThan(0);
      const keys = model.colors.map((color) => colorKey(color.color_name));
      expect(new Set(keys).size).toBe(keys.length);
      for (const color of model.colors) {
        expect(color.hex_code).toMatch(/^#[0-9A-F]{6}$/);
        expect(color.image).toMatch(/^https:\/\/static-cms-prod\.vinfastauto\.com\/statics\//);
      }
    }
  });
});
