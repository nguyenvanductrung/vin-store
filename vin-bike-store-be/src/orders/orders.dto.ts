import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min, MinLength } from 'class-validator';

export class AddCartItemDto {
  @IsInt() @Min(1)
  motorcycleId: number;

  @IsOptional() @IsInt() @Min(1)
  motorcycleColorId?: number;

  @IsInt() @Min(1)
  quantity: number;
}

export class SetCartItemQuantityDto {
  @IsInt() @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @IsString() @IsNotEmpty() @MaxLength(120)
  customerName: string;

  @IsString() @Matches(/^\+?[0-9\s().-]{8,20}$/)
  phone: string;

  @IsString() @IsNotEmpty() @MaxLength(300)
  address: string;

  @IsString() @MinLength(12) @MaxLength(100)
  idempotencyKey: string;
}

export class UpdateOrderStatusDto {
  @IsIn(['CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'])
  status: 'CONFIRMED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';

  @IsOptional() @IsString() @MaxLength(300)
  note?: string;
}

export class CreatePaymentDto {
  @IsString() @MinLength(12) @MaxLength(100)
  idempotencyKey: string;
}

export class SimulatePaymentDto {
  @IsIn(['SUCCESS', 'FAILED', 'EXPIRED'])
  outcome: 'SUCCESS' | 'FAILED' | 'EXPIRED';
}

export class PaymentCallbackDto {
  @IsString() code: string;
  @IsInt() @Min(1) orderId: number;
  @IsInt() @Min(1) amount: number;
  @IsIn(['SUCCEEDED', 'FAILED', 'EXPIRED']) status: 'SUCCEEDED' | 'FAILED' | 'EXPIRED';
  @IsString() signature: string;
}
