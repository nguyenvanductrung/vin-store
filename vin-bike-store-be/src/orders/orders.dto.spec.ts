import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { AddCartItemDto, SetCartItemQuantityDto } from './orders.dto';

describe('cart quantity validation', () => {
  it.each([0, -1, 1.5])('rejects invalid quantity %s', (quantity) => {
    const dto = plainToInstance(AddCartItemDto, { motorcycleId: 1, quantity });
    expect(validateSync(dto).some((error) => error.property === 'quantity')).toBe(true);
  });

  it('rejects zero when editing a cart item quantity', () => {
    const dto = plainToInstance(SetCartItemQuantityDto, { quantity: 0 });
    expect(validateSync(dto).some((error) => error.property === 'quantity')).toBe(true);
  });
});
