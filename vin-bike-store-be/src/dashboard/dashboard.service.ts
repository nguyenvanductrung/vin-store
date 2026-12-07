import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [motorcycles, accessories, valuations, pendingValuations, recentValuations] = await Promise.all([
      this.prisma.motorcycle.count({ where: { stock_status: 'available' } }),
      this.prisma.accessory.aggregate({ _sum: { quantity: true } }),
      this.prisma.valuation.count(),
      this.prisma.valuation.count({ where: { status: 'pending' } }),
      this.prisma.valuation.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, phone: true, brand_model: true, status: true, createdAt: true } }),
    ]);

    return {
      counts: {
        motorcycles,
        accessoryStock: accessories._sum.quantity || 0,
        valuations,
        pendingValuations,
      },
      recent: { valuations: recentValuations },
    };
  }
}
