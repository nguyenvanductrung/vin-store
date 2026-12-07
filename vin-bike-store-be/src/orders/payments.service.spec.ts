import { createHmac } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PaymentService } from './orders.service';

const secret = 'unit-test-payment-secret';
const signedInput = {
  code: 'DEMO-1234567890ABCDEF',
  orderId: 9,
  amount: 4_000_000,
  status: 'SUCCEEDED' as const,
};
const signature = createHmac('sha256', secret)
  .update(`${signedInput.code}|${signedInput.orderId}|${signedInput.amount}|${signedInput.status}`)
  .digest('hex');

afterEach(() => {
  delete process.env.PAYMENT_SIMULATOR_SECRET;
});

describe('PaymentService callback verification', () => {
  it('rejects an invalid HMAC before writing to the database', async () => {
    process.env.PAYMENT_SIMULATOR_SECRET = secret;
    const prisma = { $transaction: vi.fn() };
    const service = new PaymentService(prisma as never);

    await expect(service.applyCallback({ ...signedInput, signature: 'bad-signature' })).rejects.toThrow('Chữ ký callback không hợp lệ.');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('records a verified callback once and adds a simulated notification', async () => {
    process.env.PAYMENT_SIMULATOR_SECRET = secret;
    const tx = {
      paymentTransaction: {
        findUnique: vi.fn().mockResolvedValue({ id: 2, orderId: signedInput.orderId, amount: signedInput.amount, status: 'PENDING' }),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      order: { findUniqueOrThrow: vi.fn().mockResolvedValue({ accountId: 4, code: 'VSB-TEST' }) },
      notification: { create: vi.fn().mockResolvedValue({ id: 3 }) },
    };
    const prisma = { $transaction: vi.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)) };
    const service = new PaymentService(prisma as never);

    await expect(service.applyCallback({ ...signedInput, signature })).resolves.toEqual({ success: true, duplicate: false, status: 'SUCCEEDED' });
    expect(tx.paymentTransaction.updateMany).toHaveBeenCalledOnce();
    expect(tx.notification.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ emailStatus: 'SIMULATED' }) }));
  });

  it('does not write a notification when the signed callback is repeated', async () => {
    process.env.PAYMENT_SIMULATOR_SECRET = secret;
    const tx = {
      paymentTransaction: {
        findUnique: vi.fn().mockResolvedValue({ id: 2, orderId: signedInput.orderId, amount: signedInput.amount, status: 'SUCCEEDED' }),
        updateMany: vi.fn(),
      },
      order: { findUniqueOrThrow: vi.fn() },
      notification: { create: vi.fn() },
    };
    const prisma = { $transaction: vi.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)) };
    const service = new PaymentService(prisma as never);

    await expect(service.applyCallback({ ...signedInput, signature })).resolves.toEqual({ success: true, duplicate: true, status: 'SUCCEEDED' });
    expect(tx.paymentTransaction.updateMany).not.toHaveBeenCalled();
    expect(tx.notification.create).not.toHaveBeenCalled();
  });
});
