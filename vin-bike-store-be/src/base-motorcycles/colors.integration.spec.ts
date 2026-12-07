import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../prisma/prisma.service';
import { BaseMotorcyclesService } from './base-motorcycles.service';
import { MotorcyclesService } from '../motorcycles/motorcycles.service';
import { seedBaseMotorcycleColors } from '../../prisma/color-seeder';

const url = process.env.COLOR_TEST_DATABASE_URL;
// Integration writes are restricted to a dedicated test database, never .env's database.
if (url && (!['127.0.0.1', 'localhost'].includes(new URL(url).hostname) || !new URL(url).pathname.startsWith('/color_tests'))) {
  throw new Error('COLOR_TEST_DATABASE_URL must name a local color_tests database.');
}

describe.skipIf(!url)('Color persistence in PostgreSQL', () => {
  let prisma: PrismaClient;
  let bases: BaseMotorcyclesService;
  let bikes: MotorcyclesService;
  const created: number[] = [];
  const makeBase = async () => {
    const base = await bases.create({ name: `Color test ${crypto.randomUUID()}`, colors: [
      { color_name: 'Trắng', hex_code: '#ffffff', image: '/uploads/white.webp' },
      { color_name: 'Đỏ', hex_code: '#ff0000', image: '/uploads/red.webp' },
    ] });
    created.push(base.id);
    return base;
  };
  beforeAll(async () => {
    prisma = new PrismaClient({ datasources: { db: { url: url! } } });
    bases = new BaseMotorcyclesService(prisma as PrismaService);
    bikes = new MotorcyclesService(prisma as PrismaService);
    await prisma.$connect();
  });
  afterAll(async () => {
    await prisma.motorcycle.deleteMany({ where: { base_motorcycle_id: { in: created } } });
    await prisma.baseMotorcycle.deleteMany({ where: { id: { in: created } } });
    await prisma.$disconnect();
  });

  it('preserves IDs, ordering and omitted colors during partial updates', async () => {
    const base = await makeBase();
    await bases.update(base.id, { segment: 'Test' });
    expect((await bases.findOne(base.id)).colors).toEqual(base.colors);
    expect((await bases.update(base.id, { name: base.name })).slug).toBe(base.slug);
    const reordered = await bases.update(base.id, { colors: [...base.colors].reverse().map((color, sort_order) => ({ ...color, sort_order })) });
    expect(reordered.colors.map((color) => color.id)).toEqual([...base.colors].reverse().map((color) => color.id));
    const archived = await bases.update(base.id, { colors: [] });
    expect(archived.colors).toHaveLength(2);
    expect(archived.colors.every((color) => !color.is_active)).toBe(true);
  });

  it('allows swapping names without a transient uniqueness error', async () => {
    const base = await makeBase();
    const updated = await bases.update(base.id, { colors: base.colors.map((color, index) => ({ ...color, color_name: base.colors[1-index].color_name })) });
    expect(updated.colors.map((color) => color.id)).toEqual(base.colors.map((color) => color.id));
    expect(updated.colors.map((color) => color.color_name)).toEqual(['Đỏ', 'Trắng']);
  });

  it('rejects foreign IDs and rolls back every field on a name conflict', async () => {
    const a = await makeBase();
    const b = await makeBase();
    await expect(bases.update(a.id, { name: 'Should not persist', colors: [b.colors[0]] })).rejects.toThrow('không thuộc');
    await expect(bases.update(a.id, { name: 'Should not persist', colors: [{ ...a.colors[0], color_name: a.colors[1].color_name }] })).rejects.toThrow('đã tồn tại');
    const unchanged = await bases.findOne(a.id);
    expect(unchanged.name).toBe(a.name);
    expect(unchanged.colors).toEqual(a.colors);
  });

  it('copies variant data and computes the listing price from the cheapest color', async () => {
    const base = await makeBase();
    const { id: _id, color_key: _key, sort_order: _order, is_active: _active, base_motorcycle_id: _base, ...snapshot } = base.colors[0];
    const bike = await bikes.create({ name: `Snapshot ${crypto.randomUUID()}`, base_motorcycle_id: base.id, type: 'new', year: 2026, color: 'Nhiều màu', price: 999,
      colors: [{ ...snapshot, image: snapshot.image ?? undefined, price: 200, original_price: 300 }, { color_name: 'Đỏ', hex_code: '#FF0000', image: '/uploads/red.webp', price: 100 }],
    });
    expect(Number(bike.price)).toBe(100);
    expect(bike.original_price).toBeNull();
    await bases.update(base.id, { colors: [{ ...base.colors[0], color_name: 'Trắng mới', image: '/uploads/new.webp', is_active: false }, base.colors[1]] });
    expect((await bikes.findOne(bike.id)).colors[0].color_name).toBe('Trắng');
    expect((await bikes.findOne(bike.id)).colors[0].image).toBe('/uploads/white.webp');

    const before = await bikes.findOne(bike.id);
    await expect(bikes.update(bike.id, { slug: null, colors: [{ color_name: 'Xanh', hex_code: '#00FF00', image: '/uploads/green.webp', price: 150 }] } as never)).rejects.toThrow();
    expect((await bikes.findOne(bike.id)).colors).toEqual(before.colors);
    await bikes.update(bike.id, { colors: [{ color_name: 'Xanh', hex_code: '#00FF00', image: '/uploads/green.webp', price: 150, original_price: 200 }] } as never);
    expect((await bikes.findOne(bike.id)).colors.map((color) => color.color_name)).toEqual(['Xanh']);
  });

  it('rejects duplicate listing colors and discounts from another color', async () => {
    const base = await makeBase();
    const payload = { name: 'Invalid', base_motorcycle_id: base.id, type: 'new' as const, year: 2026, color: 'Nhiều màu', price: 1 };
    await expect(bikes.create({ ...payload, colors: [
      { color_name: 'Đỏ', hex_code: '#FF0000', price: 100 }, { color_name: ' do ', hex_code: '#FF0000', price: 100 },
    ] })).rejects.toThrow('trùng');
    await expect(bikes.create({ ...payload, colors: [{ color_name: 'Đỏ', hex_code: '#FF0000', price: 100, original_price: 90 }] })).rejects.toThrow('Giá gốc');
  });

  it('previews imports without writing, then imports idempotently and preserves shop edits', async () => {
    const original = await prisma.baseMotorcycle.findUnique({ where: { slug: 'vinfast-amio' }, include: { colors: true } });
    const base = original ?? await prisma.baseMotorcycle.create({ data: { name: 'VinFast Amio', slug: 'vinfast-amio' } });
    if (!original) created.push(base.id);
    const previousColors = original?.colors ?? [];
    // Existing test fixtures may already contain the catalog. Restore them in finally.
    await prisma.baseMotorcycleColor.deleteMany({ where: { base_motorcycle_id: base.id } });
    try {
      const preview = await seedBaseMotorcycleColors(prisma);
      expect(preview.colors_to_add).toBe(5);
      expect(await prisma.baseMotorcycleColor.count({ where: { base_motorcycle_id: base.id } })).toBe(0);
      const imported = await seedBaseMotorcycleColors(prisma, { apply: true });
      expect(imported.colors_added).toBe(5);
      const first = await prisma.baseMotorcycleColor.findFirstOrThrow({ where: { base_motorcycle_id: base.id } });
      await prisma.baseMotorcycleColor.update({ where: { id: first.id }, data: { image: '/uploads/shop-photo.webp', is_active: false } });
      const before = await bases.findOne(base.id);
      expect((await seedBaseMotorcycleColors(prisma, { apply: true })).colors_added).toBe(0);
      expect((await bases.findOne(base.id)).colors).toEqual(before.colors);
    } finally {
      await prisma.baseMotorcycleColor.deleteMany({ where: { base_motorcycle_id: base.id } });
      if (previousColors.length) await prisma.baseMotorcycleColor.createMany({ data: previousColors });
    }
  });
});
