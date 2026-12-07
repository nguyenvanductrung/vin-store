import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMotorcycleDto, FilterMotorcycleDto, UpdateMotorcycleDto } from './dto/motorcycle.dto';
import { colorKey } from '../common/color';

const motorcycleInclude = {
  colors: { orderBy: { id: 'asc' as const } },
  base_motorcycle: {
    include: { colors: { where: { is_active: true }, orderBy: [{ sort_order: 'asc' as const }, { id: 'asc' as const }] } },
  },
};

@Injectable()
export class MotorcyclesService {
  constructor(private prisma: PrismaService) {}

  async findAll(filter: FilterMotorcycleDto) {
    const where: any = { stock_status: 'available' };

    if (filter.type) where.type = filter.type;
    const baseMotorcycleFilter: Record<string, unknown> = {
      brand: { equals: 'VinFast', mode: 'insensitive' },
    };
    if (filter.brand_model) baseMotorcycleFilter.name = { contains: filter.brand_model, mode: 'insensitive' };
    if (filter.license_required !== undefined) where.license_required = filter.license_required;
    if (filter.min_price || filter.max_price) {
      where.price = {};
      if (filter.min_price) where.price.gte = filter.min_price;
      if (filter.max_price) where.price.lte = filter.max_price;
    }
    if (filter.segment) baseMotorcycleFilter.segment = filter.segment;
    if (filter.battery_type) baseMotorcycleFilter.battery_type = filter.battery_type;
    where.base_motorcycle = { is: baseMotorcycleFilter };

    const motorcycles = await this.prisma.motorcycle.findMany({
      where,
      orderBy: [{ is_featured: 'desc' }, { createdAt: 'desc' }],
      include: motorcycleInclude,
    });
    return motorcycles.filter((motorcycle) => this.hasRealImage([
      ...motorcycle.images,
      ...motorcycle.colors.map((color) => color.image),
    ]));
  }

  async findFeatured() {
    const motorcycles = await this.prisma.motorcycle.findMany({
      where: {
        is_featured: true,
        stock_status: 'available',
        base_motorcycle: { is: { brand: { equals: 'VinFast', mode: 'insensitive' } } },
      },
      orderBy: { createdAt: 'desc' },
      include: motorcycleInclude,
    });
    return motorcycles
      .filter((motorcycle) => this.hasRealImage([
        ...motorcycle.images,
        ...motorcycle.colors.map((color) => color.image),
      ]))
      .slice(0, 6);
  }

  async findOne(id: number) {
    const moto = await this.prisma.motorcycle.findUnique({
      where: { id },
      include: motorcycleInclude,
    });
    if (!moto) throw new NotFoundException('Không tìm thấy xe');
    return moto;
  }

  async findBySlug(slug: string) {
    const moto = await this.prisma.motorcycle.findFirst({
      where: {
        slug,
        stock_status: 'available',
        base_motorcycle: { is: { brand: { equals: 'VinFast', mode: 'insensitive' } } },
      },
      include: motorcycleInclude,
    });
    if (!moto || !this.hasRealImage([
      ...moto.images,
      ...moto.colors.map((color) => color.image),
    ])) throw new NotFoundException('Không tìm thấy xe');
    return moto;
  }

  async create(dto: CreateMotorcycleDto) {
    this.assertValidColors(dto.type, dto.colors);
    await this.assertVinFastBaseMotorcycle(dto.base_motorcycle_id);
    this.assertHasRealImage([
      ...(dto.images ?? []),
      ...(dto.colors ?? []).map((color) => color.image),
    ]);
    const slug = this.generateSlug(dto.name);
    const { colors, stock_status, ...data } = dto;
    const pricing = this.variantPricing(colors);
    return this.prisma.motorcycle.create({
      data: {
        ...data,
        ...pricing,
        stock_status: stock_status ?? 'available',
        slug,
        colors: colors ? { create: colors } : undefined,
      },
    });
  }

  async update(id: number, dto: UpdateMotorcycleDto) {
    const existing = await this.findOne(id);
    this.assertValidColors(dto.type ?? existing.type, dto.colors);
    await this.assertVinFastBaseMotorcycle(dto.base_motorcycle_id ?? existing.base_motorcycle_id);
    const { colors, stock_status, ...data } = dto;
    this.assertHasRealImage([
      ...(dto.images ?? existing.images),
      ...((colors ?? existing.colors).map((color) => color.image)),
    ]);

    return this.prisma.motorcycle.update({
      where: { id },
      data: {
        ...data,
        ...this.variantPricing(colors),
        stock_status: stock_status ?? existing.stock_status,
        // Nested writes roll back the removal if any part of the update fails.
        colors: colors ? { deleteMany: {}, create: colors } : undefined,
      },
    });
  }

  private assertValidColors(type: string, colors: CreateMotorcycleDto['colors']) {
    if (colors === undefined) return; // Legacy listings may have no variants yet.
    if (!Array.isArray(colors)) throw new BadRequestException('Danh sách màu không hợp lệ.');
    if (type === 'new' && colors.length === 0) throw new BadRequestException('Xe mới cần ít nhất một màu.');
    const keys = new Set<string>();
    for (const color of colors) {
      const key = colorKey(color.color_name);
      if (!key || keys.has(key)) throw new BadRequestException('Tên màu bị trùng hoặc không hợp lệ.');
      if (!Number.isSafeInteger(color.price) || color.price <= 0 || color.price > 999_999_999_999) throw new BadRequestException('Giá bán theo màu phải là số nguyên từ 1 đến 999.999.999.999 đồng.');
      if (color.original_price != null && color.original_price <= color.price) throw new BadRequestException('Giá gốc phải lớn hơn giá bán của cùng màu.');
      keys.add(key);
    }
  }

  private variantPricing(colors: CreateMotorcycleDto['colors']) {
    if (!colors?.length) return {};
    const cheapest = colors.reduce((a, b) => a.price <= b.price ? a : b);
    return { price: cheapest.price, original_price: cheapest.original_price ?? null };
  }

  async markAsSold(id: number) {
    await this.findOne(id);
    return this.prisma.motorcycle.update({
      where: { id },
      data: { stock_status: 'sold' },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.motorcycle.delete({ where: { id } });
  }

  async findAllAdmin(page: number = 1, limit: number = 10, filter?: any) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filter?.type) where.type = filter.type;
    if (filter?.stock === 'in_stock') where.stock_status = 'available';
    if (filter?.stock === 'out_of_stock') where.stock_status = 'sold';

    const [data, total] = await Promise.all([
      this.prisma.motorcycle.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: motorcycleInclude,
      }),
      this.prisma.motorcycle.count({ where })
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  private generateSlug(name: string): string {
    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
    return `${slug}-${Date.now()}`;
  }

  private async assertVinFastBaseMotorcycle(id: number) {
    const baseMotorcycle = await this.prisma.baseMotorcycle.findUnique({
      where: { id },
      select: { brand: true },
    });
    if (!baseMotorcycle) throw new NotFoundException('Không tìm thấy dòng xe');
    if (baseMotorcycle.brand.trim().toLowerCase() !== 'vinfast') {
      throw new BadRequestException('Cửa hàng chỉ kinh doanh xe VinFast.');
    }
  }

  private assertHasRealImage(images: Array<string | null | undefined>) {
    if (!this.hasRealImage(images)) {
      throw new BadRequestException('Vui lòng thêm ít nhất một ảnh thật của xe trước khi đăng bán.');
    }
  }

  private hasRealImage(images: Array<string | null | undefined>) {
    return images.some((image) => {
      const normalized = image?.trim().replace(/\\/g, '/');
      return Boolean(
        normalized
        && !/(^|\/)default-bike\.png(?:[?#].*)?$/i.test(normalized)
        && !/(?:hero-text-logo|logo-ten-xe)/i.test(normalized),
      );
    });
  }
}
