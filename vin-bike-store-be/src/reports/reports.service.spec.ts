import { Prisma } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  it('uses Vietnam calendar-day boundaries and excludes cancelled order value', async () => {
    const prisma = {
      order: {
        findMany: vi.fn().mockResolvedValue([
          { code: 'VSB-1', status: 'PENDING_CONFIRMATION', totalAmount: new Prisma.Decimal(10_000_000), createdAt: new Date('2026-12-06T19:00:00.000Z'), payments: [{ amount: new Prisma.Decimal(2_000_000) }] },
          { code: 'VSB-2', status: 'CANCELLED', totalAmount: new Prisma.Decimal(5_000_000), createdAt: new Date('2026-12-07T10:00:00.000Z'), payments: [] },
        ]),
      },
    };
    const service = new ReportsService(prisma as never);

    const report = await service.sales('2026-12-07', '2026-12-07');

    expect(report.range.startUtc).toBe('2026-12-06T17:00:00.000Z');
    expect(report.range.endExclusiveUtc).toBe('2026-12-07T17:00:00.000Z');
    expect(report.totals.validOrderCount).toBe(1);
    expect(report.totals.validOrderValue).toBe('10000000');
    expect(report.totals.successfulDeposits).toBe('2000000');
  });
});
