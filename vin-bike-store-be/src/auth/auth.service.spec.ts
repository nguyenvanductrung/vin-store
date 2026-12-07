import { describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service';

describe('AuthService account administration', () => {
  it('prevents locking the only active administrator', async () => {
    const admin = { id: 2, role: 'ADMIN', isActive: true };
    const tx = {
      account: {
        findUniqueOrThrow: vi.fn().mockResolvedValue(admin),
        count: vi.fn().mockResolvedValue(1),
        update: vi.fn(),
      },
      auditLog: { create: vi.fn() },
    };
    const prisma = {
      account: { findUnique: vi.fn().mockResolvedValue(admin) },
      $transaction: vi.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)),
    };
    const service = new AuthService(prisma as never, {} as never);

    await expect(service.updateAccount(
      { id: 1, role: 'ADMIN', principalType: 'account' },
      2,
      { isActive: false },
    )).rejects.toThrow('Không thể khóa hoặc hạ quyền Admin đang hoạt động cuối cùng.');
    expect(tx.account.update).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it('increments token version and writes an audit record when changing roles', async () => {
    const target = { id: 2, role: 'ADMIN', isActive: true };
    const tx = {
      account: {
        findUniqueOrThrow: vi.fn().mockResolvedValue(target),
        count: vi.fn().mockResolvedValue(2),
        update: vi.fn().mockResolvedValue({ id: 2, role: 'STAFF', isActive: true }),
      },
      auditLog: { create: vi.fn().mockResolvedValue({ id: 7 }) },
    };
    const prisma = {
      account: { findUnique: vi.fn().mockResolvedValue(target) },
      $transaction: vi.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)),
    };
    const service = new AuthService(prisma as never, {} as never);

    await service.updateAccount(
      { id: 1, role: 'ADMIN', principalType: 'account' },
      2,
      { role: 'STAFF' },
    );

    expect(tx.account.update).toHaveBeenCalledWith(expect.objectContaining({
      data: { isActive: undefined, role: 'STAFF', tokenVersion: { increment: 1 } },
    }));
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });
});
