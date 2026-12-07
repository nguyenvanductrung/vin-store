import { BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service';
import { BaseMotorcyclesService } from './base-motorcycles.service';
import { CreateBaseMotorcycleDto } from './dto/create-base-motorcycle.dto';
import { UpdateBaseMotorcycleDto } from './dto/update-base-motorcycle.dto';
import { CreateMotorcycleDto } from '../motorcycles/dto/motorcycle.dto';

describe('Base motorcycle colors', () => {
  it.each([
    [{ color_name: '   ', hex_code: '#FFFFFF' }],
    [{ color_name: 'Trắng', hex_code: 'white' }],
    [{ color_name: 'Trắng', hex_code: '#FFFFFF', sort_order: -1 }],
    [{ color_name: 'Trắng', hex_code: '#FFFFFF', id: '1' }],
  ])('rejects invalid nested color data: %j', (color) => {
    expect(validateSync(plainToInstance(CreateBaseMotorcycleDto, { name: 'VinFast Test', colors: [color] })).length).toBeGreaterThan(0);
  });

  it('accepts an empty color catalogue and trims color names', () => {
    const dto = plainToInstance(CreateBaseMotorcycleDto, { name: ' Test ', colors: [{ color_name: ' Trắng ', hex_code: '#ffffff' }] });
    expect(validateSync(dto)).toHaveLength(0);
    expect(dto.colors?.[0].color_name).toBe('Trắng');
    expect(validateSync(plainToInstance(CreateBaseMotorcycleDto, { name: 'Test', colors: [] }))).toHaveLength(0);
  });

  it('rejects accent/case/whitespace variants of duplicate names before writing', () => {
    const prisma = { baseMotorcycle: { create: vi.fn() } };
    const service = new BaseMotorcyclesService(prisma as unknown as PrismaService);
    expect(() => service.create({ name: 'Test', colors: [
      { color_name: ' Đỏ  Đô ', hex_code: '#ff0000' },
      { color_name: 'do do', hex_code: '#aa0000' },
    ] })).toThrow(BadRequestException);
    expect(prisma.baseMotorcycle.create).not.toHaveBeenCalled();
  });

  it('rejects null color arrays even on partial updates', async () => {
    const service = new BaseMotorcyclesService({} as PrismaService);
    await expect(service.update(1, { colors: null } as unknown as UpdateBaseMotorcycleDto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects invalid variant prices, empty names and malformed hex codes at the API boundary', () => {
    const motorcycle = { name: 'Test', base_motorcycle_id: 1, type: 'new', year: 2026, color: 'Nhiều màu', price: 10 };
    for (const color of [
      { color_name: 'Trắng', hex_code: '#FFFFFF', price: -1 },
      { color_name: 'Trắng', hex_code: '#FFFFFF', price: 1.5 },
      { color_name: ' ', hex_code: '#FFFFFF', price: 10 },
      { color_name: 'Trắng', hex_code: 'white', price: 10 },
    ]) {
      expect(validateSync(plainToInstance(CreateMotorcycleDto, { ...motorcycle, colors: [color] })).length).toBeGreaterThan(0);
    }
  });
});
