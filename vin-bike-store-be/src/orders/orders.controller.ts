import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, RolesGuard } from '../auth/roles';
import type { AuthPrincipal } from '../auth/auth.service';
import { AddCartItemDto, CreateOrderDto, CreatePaymentDto, PaymentCallbackDto, SetCartItemQuantityDto, SimulatePaymentDto, UpdateOrderStatusDto } from './orders.dto';
import { OrdersService, PaymentService } from './orders.service';
import { OrderStatus, PaymentStatus } from '@prisma/client';

@ApiTags('Giỏ hàng và đơn hàng')
@ApiBearerAuth()
@Controller()
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class CustomerOrdersController {
  constructor(private readonly orders: OrdersService, private readonly payments: PaymentService) {}

  @Get('cart') @Roles('CUSTOMER')
  getCart(@CurrentUser() user: AuthPrincipal) { return this.orders.getCart(user.id); }

  @Post('cart/items') @Roles('CUSTOMER')
  addCartItem(@CurrentUser() user: AuthPrincipal, @Body() dto: AddCartItemDto) { return this.orders.addCartItem(user.id, dto); }

  @Patch('cart/items/:id') @Roles('CUSTOMER')
  setQuantity(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number, @Body() dto: SetCartItemQuantityDto) { return this.orders.setCartItemQuantity(user.id, id, dto.quantity); }

  @Delete('cart/items/:id') @Roles('CUSTOMER')
  removeCartItem(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number) { return this.orders.removeCartItem(user.id, id); }

  @Post('orders') @Roles('CUSTOMER')
  createOrder(@CurrentUser() user: AuthPrincipal, @Body() dto: CreateOrderDto) { return this.orders.createOrder(user.id, dto); }

  @Get('orders') @Roles('CUSTOMER')
  listMine(@CurrentUser() user: AuthPrincipal, @Query('status') status?: string) { return this.orders.listMine(user.id, this.toOrderStatus(status)); }

  @Get('orders/:id') @Roles('CUSTOMER')
  getMine(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number) { return this.orders.getMine(user.id, id); }

  @Post('orders/:id/cancel') @Roles('CUSTOMER')
  cancelMine(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number) { return this.orders.cancelMine(user.id, id); }

  @Post('orders/:id/payments') @Roles('CUSTOMER')
  createPayment(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number, @Body() dto: CreatePaymentDto) { return this.payments.start(user.id, id, dto.idempotencyKey); }

  @Post('payments/:code/simulate') @Roles('CUSTOMER')
  simulatePayment(@CurrentUser() user: AuthPrincipal, @Param('code') code: string, @Body() dto: SimulatePaymentDto) { return this.payments.simulate(user.id, code, dto.outcome); }

  @Get('notifications') @Roles('CUSTOMER')
  notifications(@CurrentUser() user: AuthPrincipal) { return this.orders.notifications(user.id); }

  private toOrderStatus(value?: string): OrderStatus | undefined {
    if (!value) return undefined;
    if (!Object.values(OrderStatus).includes(value as OrderStatus)) throw new BadRequestException('Trạng thái đơn hàng không hợp lệ.');
    return value as OrderStatus;
  }
}

@ApiTags('Quản trị đơn hàng và thanh toán mô phỏng')
@ApiBearerAuth()
@Controller('admin/orders')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('STAFF', 'ADMIN')
export class AdminOrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Get()
  list(@Query('status') status?: string) {
    if (status && !Object.values(OrderStatus).includes(status as OrderStatus)) throw new BadRequestException('Trạng thái đơn hàng không hợp lệ.');
    return this.orders.listAdmin(status as OrderStatus | undefined);
  }
  @Patch(':id/status')
  update(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOrderStatusDto) {
    return this.orders.updateStatus(id, user.id, dto);
  }
}

@ApiTags('Callback thanh toán demo')
@Controller('payments')
export class PaymentCallbackController {
  constructor(private readonly payments: PaymentService) {}
  @Post('callback')
  callback(@Body() dto: PaymentCallbackDto) { return this.payments.applyCallback(dto as { code: string; orderId: number; amount: number; status: PaymentStatus; signature: string }); }
}
