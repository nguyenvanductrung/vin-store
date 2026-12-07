import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, PaymentStatus, Prisma } from '@prisma/client';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AddCartItemDto, CreateOrderDto, UpdateOrderStatusDto } from './orders.dto';

const orderInclude = {
  items: { orderBy: { id: 'asc' as const } },
  statusHistory: { orderBy: { createdAt: 'asc' as const }, include: { changedBy: { select: { id: true, name: true, email: true } } } },
  payments: { orderBy: { createdAt: 'desc' as const }, select: { code: true, amount: true, status: true, createdAt: true } },
};

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(accountId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { accountId },
      include: { items: { include: { motorcycle: true, motorcycleColor: true }, orderBy: { createdAt: 'asc' } } },
    });
    return cart ?? this.prisma.cart.create({ data: { accountId }, include: { items: true } });
  }

  async addCartItem(accountId: number, input: AddCartItemDto) {
    return this.prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({ where: { accountId }, update: {}, create: { accountId } });
      const motorcycle = await tx.motorcycle.findUnique({ where: { id: input.motorcycleId }, include: { colors: true } });
      if (!motorcycle || motorcycle.is_discontinued || motorcycle.stock_status !== 'available') throw new NotFoundException('Xe không còn được bán.');

      let sku = motorcycle.sku;
      let available = motorcycle.quantity;
      let colorId: number | null = null;
      if (input.motorcycleColorId) {
        const color = motorcycle.colors.find((variant) => variant.id === input.motorcycleColorId);
        if (!color || !color.is_active || color.is_discontinued) throw new NotFoundException('Phiên bản xe không còn được bán.');
        sku = color.sku;
        available = color.quantity;
        colorId = color.id;
      } else if (motorcycle.colors.some((variant) => variant.is_active && !variant.is_discontinued)) {
        throw new BadRequestException('Hãy chọn màu xe trước khi thêm vào giỏ.');
      }
      if (!Number.isInteger(input.quantity) || input.quantity <= 0) throw new BadRequestException('Số lượng phải là số nguyên dương.');
      const existing = await tx.cartItem.findUnique({ where: { cartId_sku: { cartId: cart.id, sku } } });
      const quantity = (existing?.quantity ?? 0) + input.quantity;
      if (quantity > available) throw new ConflictException('Số lượng vượt quá tồn kho hiện tại.');
      return tx.cartItem.upsert({
        where: { cartId_sku: { cartId: cart.id, sku } },
        update: { quantity },
        create: { cartId: cart.id, motorcycleId: motorcycle.id, motorcycleColorId: colorId, sku, quantity },
        include: { motorcycle: true, motorcycleColor: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async setCartItemQuantity(accountId: number, itemId: number, quantity: number) {
    if (!Number.isInteger(quantity) || quantity <= 0) throw new BadRequestException('Số lượng phải là số nguyên dương.');
    const item = await this.prisma.cartItem.findFirst({ where: { id: itemId, cart: { accountId } }, include: { motorcycle: true, motorcycleColor: true } });
    if (!item) throw new NotFoundException('Không tìm thấy sản phẩm trong giỏ.');
    const available = item.motorcycleColorId ? item.motorcycleColor?.quantity ?? 0 : item.motorcycle.quantity;
    if (quantity > available) throw new ConflictException('Số lượng vượt quá tồn kho hiện tại.');
    return this.prisma.cartItem.update({ where: { id: item.id }, data: { quantity }, include: { motorcycle: true, motorcycleColor: true } });
  }

  async removeCartItem(accountId: number, itemId: number) {
    const item = await this.prisma.cartItem.findFirst({ where: { id: itemId, cart: { accountId } } });
    if (!item) throw new NotFoundException('Không tìm thấy sản phẩm trong giỏ.');
    await this.prisma.cartItem.delete({ where: { id: item.id } });
    return { success: true };
  }

  async createOrder(accountId: number, input: CreateOrderDto) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const order = await this.prisma.$transaction(async (tx) => {
          const existing = await tx.order.findUnique({ where: { accountId_idempotencyKey: { accountId, idempotencyKey: input.idempotencyKey } }, include: orderInclude });
          if (existing) return existing;
          const cart = await tx.cart.findUnique({ where: { accountId }, include: { items: { include: { motorcycle: true, motorcycleColor: true } } } });
          if (!cart?.items.length) throw new BadRequestException('Giỏ hàng đang trống.');

          let total = 0;
          const snapshots: Array<{ item: typeof cart.items[number]; price: number; name: string; color: string; battery: string | null; image: string | null }> = [];
          for (const item of cart.items) {
            const motorcycle = item.motorcycle;
            const variant = item.motorcycleColor;
            if (motorcycle.is_discontinued || motorcycle.stock_status !== 'available' || (variant && (!variant.is_active || variant.is_discontinued))) {
              throw new ConflictException('Một sản phẩm trong giỏ không còn được bán.');
            }
            const price = Number(variant?.price ?? motorcycle.price);
            const lineTotal = price * item.quantity;
            if (!Number.isSafeInteger(lineTotal) || lineTotal < 1) throw new BadRequestException('Giá trị đơn hàng không hợp lệ.');
            total += lineTotal;
            snapshots.push({ item, price, name: motorcycle.name, color: variant?.color_name ?? motorcycle.color, battery: variant?.battery_option ?? motorcycle.battery_option, image: variant?.image ?? motorcycle.images[0] ?? null });
          }
          if (!Number.isSafeInteger(total) || total > 999_999_999_999) throw new BadRequestException('Tổng giá trị đơn hàng vượt giới hạn.');

          const order = await tx.order.create({
            data: {
              code: `VSB-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`,
              accountId,
              customerName: input.customerName.trim(),
              phone: input.phone.trim(),
              address: input.address.trim(),
              totalAmount: total,
              depositAmount: Math.ceil(total * 0.2),
              idempotencyKey: input.idempotencyKey,
              items: { create: snapshots.map(({ item, price, name, color, battery, image }) => ({
                motorcycleId: item.motorcycleId,
                motorcycleColorId: item.motorcycleColorId,
                sku: item.sku,
                motorcycleName: name,
                colorName: color,
                batteryOption: battery,
                image,
                unitPrice: price,
                quantity: item.quantity,
                lineTotal: price * item.quantity,
              })) },
              statusHistory: { create: { fromStatus: null, toStatus: 'PENDING_CONFIRMATION', note: 'Khách tạo đơn' } },
            },
          });

          for (const { item } of snapshots) {
            const before = item.motorcycleColorId ? item.motorcycleColor!.quantity : item.motorcycle.quantity;
            if (item.motorcycleColorId) {
              const variantUpdate = await tx.motorcycleColor.updateMany({ where: { id: item.motorcycleColorId, quantity: { gte: item.quantity }, is_active: true, is_discontinued: false }, data: { quantity: { decrement: item.quantity } } });
              if (variantUpdate.count !== 1) throw new ConflictException('Tồn kho vừa thay đổi; vui lòng tải lại giỏ hàng.');
            }
            const inventoryUpdate = await tx.motorcycle.updateMany({
              where: { id: item.motorcycleId, quantity: { gte: item.quantity }, is_discontinued: false, stock_status: 'available' },
              data: { quantity: { decrement: item.quantity } },
            });
            if (inventoryUpdate.count !== 1) throw new ConflictException('Tồn kho vừa thay đổi; vui lòng tải lại giỏ hàng.');
            if (item.motorcycle.type === 'old') {
              const remaining = await tx.motorcycle.findUniqueOrThrow({ where: { id: item.motorcycleId }, select: { quantity: true } });
              await tx.motorcycle.update({ where: { id: item.motorcycleId }, data: { stock_status: remaining.quantity > 0 ? 'available' : 'sold' } });
            }
            await tx.inventoryMovement.create({ data: {
              motorcycleId: item.motorcycleId,
              motorcycleColorId: item.motorcycleColorId,
              changedById: accountId,
              delta: -item.quantity,
              quantityBefore: before,
              quantityAfter: before - item.quantity,
              reason: `Đặt đơn ${order.code}`,
              orderId: order.id,
            } });
          }

          await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
          return tx.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
        await this.ensureOrderNotification(order.id, accountId, order.code);
        return order;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034' && attempt < 2) continue;
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const duplicate = await this.prisma.order.findUnique({ where: { accountId_idempotencyKey: { accountId, idempotencyKey: input.idempotencyKey } }, include: orderInclude });
          if (duplicate) {
            await this.ensureOrderNotification(duplicate.id, accountId, duplicate.code);
            return duplicate;
          }
        }
        throw error;
      }
    }
    throw new ConflictException('Không thể xử lý đơn đồng thời; hãy thử lại.');
  }

  listMine(accountId: number, status?: OrderStatus) {
    return this.prisma.order.findMany({ where: { accountId, ...(status ? { status } : {}) }, orderBy: { createdAt: 'desc' }, include: orderInclude });
  }

  async getMine(accountId: number, id: number) {
    const order = await this.prisma.order.findFirst({ where: { id, accountId }, include: orderInclude });
    if (!order) throw new NotFoundException('Không tìm thấy đơn hàng.');
    return order;
  }

  async cancelMine(accountId: number, id: number) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({ where: { id, accountId }, include: { items: true } });
      if (!order) throw new NotFoundException('Không tìm thấy đơn hàng.');
      if (order.status !== 'PENDING_CONFIRMATION') throw new ConflictException('Chỉ có thể tự hủy đơn đang chờ xác nhận. Vui lòng liên hệ cửa hàng.');
      await this.cancelAndRestock(tx, order, accountId, 'Khách tự hủy đơn');
      return tx.order.findUniqueOrThrow({ where: { id }, include: orderInclude });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async listAdmin(status?: OrderStatus) {
    return this.prisma.order.findMany({ where: status ? { status } : {}, orderBy: { createdAt: 'desc' }, include: { ...orderInclude, account: { select: { id: true, email: true, name: true } } } });
  }

  async updateStatus(id: number, actorId: number, input: UpdateOrderStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new NotFoundException('Không tìm thấy đơn hàng.');
      const allowed: Record<OrderStatus, OrderStatus[]> = {
        PENDING_CONFIRMATION: ['CONFIRMED', 'CANCELLED'],
        CONFIRMED: ['SHIPPING', 'CANCELLED'],
        SHIPPING: ['COMPLETED'],
        COMPLETED: [],
        CANCELLED: [],
      };
      if (!allowed[order.status].includes(input.status)) throw new ConflictException('Chuyển trạng thái đơn hàng không hợp lệ.');
      if (input.status === 'CANCELLED') await this.cancelAndRestock(tx, order, actorId, input.note ?? 'Cửa hàng hủy đơn');
      else {
        await tx.order.update({ where: { id }, data: { status: input.status } });
        await tx.orderStatusHistory.create({ data: { orderId: id, changedById: actorId, fromStatus: order.status, toStatus: input.status, note: input.note?.trim() } });
        await this.recordNotification(tx, order.accountId, id, 'Cập nhật trạng thái đơn hàng', `Đơn ${order.code} đã chuyển sang trạng thái ${input.status}.`);
      }
      return tx.order.findUniqueOrThrow({ where: { id }, include: orderInclude });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async notifications(accountId: number) {
    return this.prisma.notification.findMany({ where: { accountId }, orderBy: { createdAt: 'desc' } });
  }

  private async ensureOrderNotification(orderId: number, accountId: number, code: string) {
    try {
      const existing = await this.prisma.notification.findFirst({ where: { orderId, accountId } });
      if (existing) return;
      await this.prisma.notification.create({ data: {
        accountId,
        orderId,
        title: 'Đã tiếp nhận đơn hàng',
        message: `Đơn ${code} đã được ghi nhận. Cửa hàng sẽ liên hệ xác nhận.`,
        status: 'SENT',
        emailStatus: 'SIMULATED',
        deliveryLog: 'Local demo outbox: không gửi email ra ngoài.',
      } });
    } catch {
      // Order/stock commit is complete; notification delivery can be retried independently.
    }
  }

  private recordNotification(tx: Prisma.TransactionClient, accountId: number, orderId: number, title: string, message: string) {
    return tx.notification.create({ data: {
      accountId,
      orderId,
      title,
      message,
      status: 'SENT',
      emailStatus: 'SIMULATED',
      deliveryLog: 'Local demo outbox: không gửi email ra ngoài.',
    } });
  }

  private async cancelAndRestock(tx: Prisma.TransactionClient, order: Prisma.OrderGetPayload<{ include: { items: true } }>, actorId: number, note: string) {
    const update = await tx.order.updateMany({ where: { id: order.id, status: order.status }, data: { status: 'CANCELLED' } });
    if (update.count !== 1) throw new ConflictException('Đơn hàng đã được xử lý ở nơi khác.');
    for (const item of order.items) {
      if (item.motorcycleColorId) {
        const variant = await tx.motorcycleColor.findUniqueOrThrow({ where: { id: item.motorcycleColorId } });
        await tx.motorcycleColor.update({ where: { id: variant.id }, data: { quantity: { increment: item.quantity } } });
        await tx.inventoryMovement.create({ data: { motorcycleId: item.motorcycleId, motorcycleColorId: variant.id, changedById: actorId, delta: item.quantity, quantityBefore: variant.quantity, quantityAfter: variant.quantity + item.quantity, reason: note, orderId: order.id } });
      } else {
        const bike = await tx.motorcycle.findUniqueOrThrow({ where: { id: item.motorcycleId } });
        await tx.inventoryMovement.create({ data: { motorcycleId: bike.id, changedById: actorId, delta: item.quantity, quantityBefore: bike.quantity, quantityAfter: bike.quantity + item.quantity, reason: note, orderId: order.id } });
      }
      const bike = await tx.motorcycle.findUniqueOrThrow({ where: { id: item.motorcycleId } });
      await tx.motorcycle.update({ where: { id: bike.id }, data: {
        quantity: { increment: item.quantity },
        stock_status: bike.type === 'old' ? 'available' : bike.stock_status,
      } });
    }
    await tx.paymentTransaction.updateMany({ where: { orderId: order.id, status: 'PENDING' }, data: { status: 'EXPIRED' } });
    await tx.orderStatusHistory.create({ data: { orderId: order.id, changedById: actorId, fromStatus: order.status, toStatus: 'CANCELLED', note } });
    await this.recordNotification(tx, order.accountId, order.id, 'Đơn hàng đã bị hủy', `Đơn ${order.code} đã bị hủy. Lượng hàng trong kho đã được hoàn lại.`);
  }
}

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  async start(accountId: number, orderId: number, idempotencyKey: string) {
    const order = await this.prisma.order.findFirst({ where: { id: orderId, accountId } });
    if (!order) throw new NotFoundException('Không tìm thấy đơn hàng.');
    if (order.status === 'CANCELLED') throw new ConflictException('Không thể đặt cọc cho đơn đã hủy.');
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await this.prisma.$transaction(async (tx) => {
          const currentOrder = await tx.order.findFirst({ where: { id: orderId, accountId }, select: { id: true, status: true, depositAmount: true } });
          if (!currentOrder) throw new NotFoundException('Không tìm thấy đơn hàng.');
          if (currentOrder.status === 'CANCELLED') throw new ConflictException('Không thể đặt cọc cho đơn đã hủy.');
          const existing = await tx.paymentTransaction.findUnique({ where: { idempotencyKey } });
          if (existing) {
            if (existing.orderId !== orderId) throw new ConflictException('Khóa yêu cầu đã được dùng cho đơn khác.');
            return { code: existing.code, amount: Number(existing.amount), status: existing.status };
          }
          const succeeded = await tx.paymentTransaction.findFirst({ where: { orderId, status: 'SUCCEEDED' } });
          if (succeeded) return { code: succeeded.code, amount: Number(succeeded.amount), status: succeeded.status };
          const pending = await tx.paymentTransaction.findFirst({ where: { orderId, status: 'PENDING' } });
          if (pending) return { code: pending.code, amount: Number(pending.amount), status: pending.status, simulator: '/api/payments/:code/simulate' };
          const transaction = await tx.paymentTransaction.create({ data: {
            code: `DEMO-${randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()}`,
            orderId,
            amount: currentOrder.depositAmount,
            idempotencyKey,
          } });
          return { code: transaction.code, amount: Number(transaction.amount), status: transaction.status, simulator: '/api/payments/:code/simulate' };
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034' && attempt < 2) continue;
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const existing = await this.prisma.paymentTransaction.findUnique({ where: { idempotencyKey } });
          if (existing?.orderId === orderId) return { code: existing.code, amount: Number(existing.amount), status: existing.status };
          const succeeded = await this.prisma.paymentTransaction.findFirst({ where: { orderId, status: 'SUCCEEDED' } });
          if (succeeded) return { code: succeeded.code, amount: Number(succeeded.amount), status: succeeded.status };
          const pending = await this.prisma.paymentTransaction.findFirst({ where: { orderId, status: 'PENDING' } });
          if (pending) return { code: pending.code, amount: Number(pending.amount), status: pending.status, simulator: '/api/payments/:code/simulate' };
        }
        throw error;
      }
    }
    throw new ConflictException('Không thể khởi tạo giao dịch đồng thời; hãy thử lại.');
  }

  async simulate(accountId: number, code: string, outcome: 'SUCCESS' | 'FAILED' | 'EXPIRED') {
    const payment = await this.prisma.paymentTransaction.findFirst({ where: { code, order: { accountId } }, include: { order: true } });
    if (!payment) throw new NotFoundException('Không tìm thấy giao dịch mô phỏng.');
    const status = outcome === 'SUCCESS' ? 'SUCCEEDED' : outcome;
    const signature = this.sign(payment.code, payment.orderId, Number(payment.amount), status);
    return this.applyCallback({ code, orderId: payment.orderId, amount: Number(payment.amount), status, signature });
  }

  async applyCallback(input: { code: string; orderId: number; amount: number; status: PaymentStatus; signature: string }) {
    if (input.status === 'PENDING') throw new BadRequestException('Callback phải có kết quả thành công, thất bại hoặc hết hạn.');
    const expected = this.sign(input.code, input.orderId, input.amount, input.status);
    const left = Buffer.from(input.signature);
    const right = Buffer.from(expected);
    if (left.length !== right.length || !timingSafeEqual(left, right)) throw new ConflictException('Chữ ký callback không hợp lệ.');
    try {
      return await this.prisma.$transaction(async (tx) => {
        const payment = await tx.paymentTransaction.findUnique({ where: { code: input.code } });
        if (!payment || payment.orderId !== input.orderId || Number(payment.amount) !== input.amount) throw new ConflictException('Mã đơn hoặc số tiền callback không khớp.');
        if (payment.status !== 'PENDING') return { success: true, duplicate: true, status: payment.status };
        const updated = await tx.paymentTransaction.updateMany({ where: { id: payment.id, status: 'PENDING' }, data: { status: input.status } });
        if (!updated.count) return { success: true, duplicate: true, status: (await tx.paymentTransaction.findUniqueOrThrow({ where: { id: payment.id } })).status };
        const order = await tx.order.findUniqueOrThrow({ where: { id: payment.orderId }, select: { accountId: true, code: true } });
        await tx.notification.create({ data: {
          accountId: order.accountId,
          orderId: payment.orderId,
          title: input.status === 'SUCCEEDED' ? 'Đặt cọc thành công' : 'Giao dịch đặt cọc đã kết thúc',
          message: `Giao dịch đặt cọc của đơn ${order.code}: ${input.status}.`,
          status: 'SENT',
          emailStatus: 'SIMULATED',
          deliveryLog: 'Local demo outbox: không gửi email ra ngoài.',
        } });
        return { success: true, duplicate: false, status: input.status };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        const current = await this.prisma.paymentTransaction.findUnique({ where: { code: input.code } });
        if (current && current.status !== 'PENDING') return { success: true, duplicate: true, status: current.status };
      }
      throw error;
    }
  }

  private sign(code: string, orderId: number, amount: number, status: string) {
    const secret = process.env.PAYMENT_SIMULATOR_SECRET;
    if (!secret && process.env.NODE_ENV === 'production') throw new Error('Configure PAYMENT_SIMULATOR_SECRET before enabling local payment simulation.');
    return createHmac('sha256', secret || 'vin-store-local-payment-simulator-only').update(`${code}|${orderId}|${amount}|${status}`).digest('hex');
  }
}
