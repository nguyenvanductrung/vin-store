import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBaseMotorcycleDto } from './dto/create-base-motorcycle.dto';
import { UpdateBaseMotorcycleDto } from './dto/update-base-motorcycle.dto';
import { BaseMotorcycleColorDto } from './dto/base-motorcycle-color.dto';
import { colorKey } from '../common/color';

const colorInclude = { colors: { orderBy: [{ sort_order: 'asc' as const }, { id: 'asc' as const }] } };

@Injectable()
export class BaseMotorcyclesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.baseMotorcycle.findMany({
      where: { brand: { equals: 'VinFast', mode: 'insensitive' } },
      orderBy: { id: 'desc' },
      include: colorInclude,
    });
  }

  async findOne(id: number) {
    const baseMotorcycle = await this.prisma.baseMotorcycle.findUnique({
      where: { id },
      include: colorInclude,
    });
    if (!baseMotorcycle) throw new NotFoundException('Không tìm thấy dòng xe');
    return baseMotorcycle;
  }

  create(data: CreateBaseMotorcycleDto) {
    const { colors, ...model } = data;
    const normalized = colors === undefined ? [] : this.normalizeColors(colors);
    if (normalized.some((color) => color.id !== undefined)) {
      throw new BadRequestException('Màu của dòng xe mới không được có ID.');
    }
    return this.prisma.baseMotorcycle.create({
      data: {
        ...model, brand: 'VinFast', slug: this.generateSlug(data.name),
        colors: { create: normalized.map(({ id: _id, ...color }) => color) },
      },
      include: colorInclude,
    });
  }

  async update(id: number, data: UpdateBaseMotorcycleDto) {
    const { colors, ...model } = data;
    const normalized = colors === undefined ? undefined : this.normalizeColors(colors);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const existing = await tx.baseMotorcycle.findUnique({ where: { id }, include: colorInclude });
        if (!existing) throw new NotFoundException('Không tìm thấy dòng xe');
        if (normalized) {
          const existingIds = new Set(existing.colors.map((color) => color.id));
          for (const color of normalized) {
            if (color.id !== undefined && !existingIds.has(color.id)) {
              throw new BadRequestException('Màu không thuộc dòng xe đang sửa.');
            }
          }
          // Release the keys first so renaming or swapping two names is atomic.
          for (const color of normalized) {
            if (color.id !== undefined) {
              await tx.baseMotorcycleColor.update({ where: { id: color.id }, data: { color_key: `__editing__${color.id}` } });
            }
          }
          // Omitted entries are archived, never deleted from historical data.
          await tx.baseMotorcycleColor.updateMany({ where: { base_motorcycle_id: id }, data: { is_active: false } });
          for (const { id: colorId, ...color } of normalized) {
            if (colorId !== undefined) {
              await tx.baseMotorcycleColor.update({ where: { id: colorId }, data: color });
            } else {
              await tx.baseMotorcycleColor.create({ data: { ...color, base_motorcycle_id: id } });
            }
          }
        }
        return tx.baseMotorcycle.update({
          where: { id },
          data: { ...model, brand: 'VinFast', ...(data.name && data.name !== existing.name ? { slug: this.generateSlug(data.name) } : {}) },
          include: colorInclude,
        });
      }, { timeout: 30000 });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Tên màu đã tồn tại trong dòng xe, kể cả màu đã ngừng sử dụng.');
      }
      throw error;
    }
  }

  private normalizeColors(colors: BaseMotorcycleColorDto[]) {
    if (!Array.isArray(colors)) throw new BadRequestException('Danh sách màu không hợp lệ.');
    const keys = new Set<string>();
    const ids = new Set<number>();
    return colors.map((color, index) => {
      const key = colorKey(color.color_name);
      if (!key || keys.has(key)) throw new BadRequestException('Tên màu bị trùng hoặc không hợp lệ.');
      if (color.id !== undefined && ids.has(color.id)) throw new BadRequestException('ID màu bị trùng.');
      keys.add(key);
      if (color.id !== undefined) ids.add(color.id);
      return {
        id: color.id, color_name: color.color_name.trim(), color_key: key,
        hex_code: color.hex_code.toUpperCase(), image: color.image?.trim() || null,
        sort_order: color.sort_order ?? index, is_active: color.is_active ?? true,
      };
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.baseMotorcycle.delete({ where: { id } });
  }

  private generateSlug(name: string) {
    const normalized = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    return `${normalized}-${Date.now()}`;
  }
}
