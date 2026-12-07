import { BadRequestException, Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async sales(from?: string, to?: string) {
    const range = this.range(from, to);
    const orders = await this.prisma.order.findMany({
      where: { createdAt: { gte: range.start, lt: range.end } },
      orderBy: { createdAt: 'asc' },
      include: { payments: { where: { status: PaymentStatus.SUCCEEDED }, select: { amount: true } } },
    });
    const validOrders = orders.filter((order) => order.status !== 'CANCELLED');
    const orderTotal = validOrders.reduce((sum, order) => sum.add(order.totalAmount), new Prisma.Decimal(0));
    const depositTotal = orders.reduce((sum, order) => sum.add(order.payments.reduce((paymentSum, payment) => paymentSum.add(payment.amount), new Prisma.Decimal(0))), new Prisma.Decimal(0));
    return {
      timezone: 'Asia/Ho_Chi_Minh',
      range: { from: from ?? null, to: to ?? null, startUtc: range.start.toISOString(), endExclusiveUtc: range.end.toISOString() },
      totals: { validOrderCount: validOrders.length, validOrderValue: orderTotal.toFixed(0), successfulDeposits: depositTotal.toFixed(0) },
      orders: orders.map((order) => ({
        code: order.code,
        createdAt: order.createdAt,
        status: order.status,
        totalAmount: order.totalAmount.toFixed(0),
        successfulDeposit: order.payments.reduce((sum, payment) => sum.add(payment.amount), new Prisma.Decimal(0)).toFixed(0),
      })),
    };
  }

  async csv(from?: string, to?: string) {
    const report = await this.sales(from, to);
    const rows = [
      ['Mã đơn', 'Thời điểm UTC', 'Trạng thái', 'Giá trị đơn (VND)', 'Cọc thành công (VND)'],
      ...report.orders.map((order) => [order.code, order.createdAt.toISOString(), order.status, order.totalAmount, order.successfulDeposit]),
      ['TỔNG ĐƠN HỢP LỆ', '', '', report.totals.validOrderValue, ''],
      ['TỔNG CỌC THÀNH CÔNG', '', '', '', report.totals.successfulDeposits],
    ];
    return `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')}`;
  }

  private range(from?: string, to?: string) {
    const start = from ? this.vietnamDate(from) : new Date('1970-01-01T00:00:00.000Z');
    const after = to ? this.vietnamDate(to) : new Date('9999-12-31T00:00:00.000Z');
    const end = to ? new Date(after.getTime() + 24 * 60 * 60 * 1000) : after;
    if (start >= end) throw new BadRequestException('Khoảng ngày không hợp lệ.');
    return { start, end };
  }

  private vietnamDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new BadRequestException('Ngày phải theo định dạng YYYY-MM-DD.');
    const date = new Date(`${value}T00:00:00+07:00`);
    const local = new Date(date.getTime() + 7 * 60 * 60 * 1000);
    const validCalendarDate = local.getUTCFullYear() === Number(value.slice(0, 4))
      && local.getUTCMonth() + 1 === Number(value.slice(5, 7))
      && local.getUTCDate() === Number(value.slice(8, 10));
    if (Number.isNaN(date.getTime()) || !validCalendarDate) throw new BadRequestException('Ngày không hợp lệ.');
    return date;
  }
}
