import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service';
import { FilterMotorcycleDto } from './dto/motorcycle.dto';
import { MotorcyclesService } from './motorcycles.service';

function createService() {
  const prisma = {
    motorcycle: {
      findMany: vi.fn().mockResolvedValue([]),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn().mockResolvedValue({}),
      update: vi.fn().mockResolvedValue({}),
    },
    motorcycleColor: {
      deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
    },
    baseMotorcycle: {
      findUnique: vi.fn().mockResolvedValue({ brand: 'VinFast' }),
    },
  };
  return {
    prisma,
    service: new MotorcyclesService(prisma as unknown as PrismaService),
  };
}

describe('MotorcyclesService', () => {
  it('loads active model colors with public details so legacy listings can display color choices', async () => {
    const { prisma, service } = createService();
    prisma.motorcycle.findFirst.mockResolvedValue({ id: 1, colors: [], images: ['/uploads/evo.webp'] });
    await service.findBySlug('vinfast-evo');
    expect(prisma.motorcycle.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      include: expect.objectContaining({
        base_motorcycle: { include: { colors: { where: { is_active: true }, orderBy: [{ sort_order: 'asc' }, { id: 'asc' }] } } },
      }),
    }));
  });
  it.each([
    ['true', true],
    ['false', false],
  ])('transforms the %s license filter into a boolean', async (value, expected) => {
    const { prisma, service } = createService();
    const filter = plainToInstance(FilterMotorcycleDto, { license_required: value });

    expect(validateSync(filter)).toHaveLength(0);
    await service.findAll(filter);

    expect(prisma.motorcycle.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        license_required: expected,
        OR: [{ type: 'new' }, { quantity: { gt: 0 } }],
        stock_status: 'available',
      }),
    }));
  });

  it('does not accept the generic placeholder as a sale photo', async () => {
    const { service } = createService();

    await expect(service.create({
      name: 'VinFast xe mới',
      base_motorcycle_id: 1,
      type: 'old',
      year: 2024,
      color: 'Đen',
      price: 10000000,
      images: ['/default-bike.png'],
    } as never)).rejects.toBeInstanceOf(BadRequestException);
  });

  it.each([
    'https://static-cms-prod.vinfastauto.com/evo-hero-text-logo.webp',
    'https://static-cms-prod.vinfastauto.com/evo-logo-ten-xe-desktop.webp',
  ])('rejects a hero/logo graphic as a sale photo: %s', async (image) => {
    const { service } = createService();

    await expect(service.create({
      name: 'VinFast xe mới',
      base_motorcycle_id: 1,
      type: 'new',
      year: 2026,
      color: 'Đỏ',
      price: 24100000,
      images: [image],
    } as never)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a motorcycle linked to a non-VinFast base model', async () => {
    const { prisma, service } = createService();
    prisma.baseMotorcycle.findUnique.mockResolvedValue({ brand: 'Honda' } as never);

    await expect(service.create({
      name: 'Honda xe máy mới',
      base_motorcycle_id: 1,
      type: 'new',
      year: 2024,
      color: 'Đen',
      price: 10000000,
      quantity: 1,
      images: ['/uploads/xe-that.webp'],
    } as never)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('keeps new motorcycles available by order when no units are physically held', async () => {
    const { prisma, service } = createService();

    await service.create({
      name: 'VinFast xe hết hàng',
      base_motorcycle_id: 1,
      type: 'new',
      year: 2024,
      color: 'Đen',
      price: 10000000,
      quantity: 0,
      images: ['/uploads/xe-that.webp'],
    } as never);

    expect(prisma.motorcycle.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ quantity: 0, stock_status: 'available' }),
    }));
  });

  it('does not make a used motorcycle available when it has zero units', async () => {
    const { prisma, service } = createService();

    await service.create({
      name: 'VinFast xe cũ đã bán',
      base_motorcycle_id: 1,
      type: 'old',
      year: 2024,
      color: 'Đen',
      price: 10000000,
      quantity: 0,
      images: ['/uploads/xe-that.webp'],
    } as never);

    expect(prisma.motorcycle.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ quantity: 0, stock_status: 'sold' }),
    }));
  });

  it('hides bikes that only have the placeholder image from public pages without deleting admin records', async () => {
    const { prisma, service } = createService();
    const placeholderBike = { id: 1, slug: 'sample-bike', images: ['/default-bike.png'], colors: [] };
    const realBike = { id: 2, slug: 'real-bike', images: ['/uploads/real-bike.webp'], colors: [] };
    prisma.motorcycle.findMany.mockResolvedValue([placeholderBike, realBike] as never);
    prisma.motorcycle.findFirst.mockResolvedValue(placeholderBike as never);
    prisma.motorcycle.findUnique.mockResolvedValue(placeholderBike as never);

    expect(await service.findAll({ type: 'old' } as never)).toEqual([realBike]);
    await expect(service.findBySlug('sample-bike')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.findOne(1)).resolves.toBe(placeholderBike);
  });

  it('updates availability when inventory changes to zero or back in stock', async () => {
    const { prisma, service } = createService();
    prisma.motorcycle.findUnique.mockResolvedValue({
      id: 1,
      images: ['/uploads/xe-that.webp'],
      colors: [],
    });

    await service.update(1, {
      quantity: 0,
      images: ['/uploads/xe-that.webp'],
    } as never);
    expect(prisma.motorcycle.update).toHaveBeenLastCalledWith(expect.objectContaining({
      data: expect.objectContaining({ quantity: 0, stock_status: 'sold' }),
    }));

    await service.update(1, {
      quantity: 2,
      images: ['/uploads/xe-that.webp'],
    } as never);
    expect(prisma.motorcycle.update).toHaveBeenLastCalledWith(expect.objectContaining({
      data: expect.objectContaining({ quantity: 2, stock_status: 'available' }),
    }));
  });
});
