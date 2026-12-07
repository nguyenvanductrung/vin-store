import { describe, expect, it, vi } from 'vitest';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  it('uses the stored variant price and decrements stock inside the order transaction', async () => {
    const item = {
      id: 3,
      motorcycleId: 1,
      motorcycleColorId: 2,
      sku: 'VAR-RED',
      quantity: 1,
      motorcycle: {
        id: 1,
        name: 'VinFast Evo',
        type: 'new',
        color: 'Đỏ',
        price: 999,
        quantity: 2,
        stock_status: 'available',
        is_discontinued: false,
        images: ['/xe.webp'],
        battery_option: 'Kèm pin',
      },
      motorcycleColor: {
        id: 2,
        sku: 'VAR-RED',
        price: 120_000_000,
        quantity: 2,
        color_name: 'Đỏ',
        battery_option: 'Kèm pin',
        image: '/do.webp',
        is_active: true,
        is_discontinued: false,
      },
    };
    const orderRecord = { id: 5, code: 'VSB-TEST', accountId: 7 };
    const tx = {
      order: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue(orderRecord),
        findUniqueOrThrow: vi.fn().mockResolvedValue(orderRecord),
      },
      cart: { findUnique: vi.fn().mockResolvedValue({ id: 4, items: [item] }) },
      motorcycleColor: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
      motorcycle: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
      inventoryMovement: { create: vi.fn().mockResolvedValue({ id: 1 }) },
      cartItem: { deleteMany: vi.fn().mockResolvedValue({ count: 1 }) },
    };
    const prisma = {
      $transaction: vi.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)),
      notification: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({ id: 1 }),
      },
      order: { findUnique: vi.fn() },
    };
    const service = new OrdersService(prisma as never);

    await service.createOrder(7, {
      customerName: 'Khách demo',
      phone: '0901234567',
      address: 'Địa chỉ demo',
      idempotencyKey: 'request-key-123456',
    });

    const orderData = tx.order.create.mock.calls[0][0].data;
    expect(orderData.totalAmount).toBe(120_000_000);
    expect(orderData.depositAmount).toBe(24_000_000);
    expect(orderData.items.create[0].unitPrice).toBe(120_000_000);
    expect(tx.motorcycleColor.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { quantity: { decrement: 1 } } }));
    expect(tx.motorcycle.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { quantity: { decrement: 1 } } }));
    expect(tx.cartItem.deleteMany).toHaveBeenCalledWith({ where: { cartId: 4 } });
    expect(prisma.notification.create).toHaveBeenCalledOnce();
  });

  it('returns the saved order for a repeated idempotency key without touching the cart', async () => {
    const savedOrder = { id: 5, code: 'VSB-TEST' };
    const tx = {
      order: { findUnique: vi.fn().mockResolvedValue(savedOrder) },
      cart: { findUnique: vi.fn() },
    };
    const prisma = {
      $transaction: vi.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)),
      notification: { findFirst: vi.fn().mockResolvedValue({ id: 1 }), create: vi.fn() },
    };
    const service = new OrdersService(prisma as never);

    await expect(service.createOrder(7, {
      customerName: 'Khách demo',
      phone: '0901234567',
      address: 'Địa chỉ demo',
      idempotencyKey: 'request-key-123456',
    })).resolves.toBe(savedOrder);
    expect(tx.cart.findUnique).not.toHaveBeenCalled();
    expect(prisma.notification.create).not.toHaveBeenCalled();
  });
});
