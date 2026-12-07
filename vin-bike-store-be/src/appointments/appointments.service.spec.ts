import { describe, expect, it, vi } from 'vitest';
import { AppointmentsService } from './appointments.service';

describe('AppointmentsService', () => {
  it('accepts a future consultation or test-ride request without routing it to valuation', async () => {
    const scheduledAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const prisma = {
      motorcycle: { findFirst: vi.fn().mockResolvedValue({ id: 12 }) },
      appointment: { create: vi.fn().mockResolvedValue({ id: 1 }) },
    };
    const service = new AppointmentsService(prisma as never);

    await service.create({
      type: 'TEST_RIDE',
      motorcycleId: 12,
      scheduledAt,
      name: 'Khách demo',
      phone: '0901234567',
    } as never);

    expect(prisma.appointment.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ type: 'TEST_RIDE', motorcycleId: 12, scheduledAt: new Date(scheduledAt) }),
    }));
  });
});
