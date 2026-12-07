import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccessoryDto, UpdateAccessoryDto } from './dto/accessory.dto';

@Injectable()
export class AccessoriesService {
  constructor(private prisma: PrismaService) {}

  findAll(category?: string) {
    return this.prisma.accessory.findMany({
      where: {
        is_active: true,
        ...(category ? { category: { contains: category, mode: 'insensitive' } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllAdmin(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.accessory.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.accessory.count()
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

  async findOne(id: number) {
    const acc = await this.prisma.accessory.findUnique({ where: { id } });
    if (!acc) throw new NotFoundException('Không tìm thấy phụ kiện');
    return acc;
  }

  create(dto: CreateAccessoryDto) {
    const slug = this.generateSlug(dto.name);
    return this.prisma.accessory.create({ data: { ...dto, slug } });
  }

  async update(id: number, dto: UpdateAccessoryDto) {
    await this.findOne(id);
    return this.prisma.accessory.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.accessory.delete({ where: { id } });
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
}
