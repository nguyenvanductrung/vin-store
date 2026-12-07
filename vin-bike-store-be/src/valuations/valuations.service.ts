import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateValuationDto, UpdateValuationStatusDto } from './dto/valuation.dto';

@Injectable()
export class ValuationsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateValuationDto) {
    return this.prisma.valuation.create({
      data: {
        brand_model: dto.brand_model,
        document_type: dto.document_type,
        year: dto.year,
        odo_range: dto.odo_range,
        condition: dto.condition,
        phone: dto.phone,
        note: dto.note,
        images: dto.images ?? [],
      },
    });
  }

  async findAll(page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;
    const [data, total] = await Promise.all([
      this.prisma.valuation.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
      }),
      this.prisma.valuation.count(),
    ]);

    return {
      data,
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findOne(id: number) {
    const valuation = await this.prisma.valuation.findUnique({ where: { id } });
    if (!valuation) throw new NotFoundException('Không tìm thấy yêu cầu định giá');
    return valuation;
  }

  async updateStatus(id: number, dto: UpdateValuationStatusDto) {
    await this.findOne(id);
    return this.prisma.valuation.update({ where: { id }, data: { status: dto.status } });
  }
}
