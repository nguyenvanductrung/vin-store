import { Module } from '@nestjs/common';
import { CustomerOrdersController, AdminOrdersController, PaymentCallbackController } from './orders.controller';
import { OrdersService, PaymentService } from './orders.service';

@Module({
  controllers: [CustomerOrdersController, AdminOrdersController, PaymentCallbackController],
  providers: [OrdersService, PaymentService],
})
export class OrdersModule {}
