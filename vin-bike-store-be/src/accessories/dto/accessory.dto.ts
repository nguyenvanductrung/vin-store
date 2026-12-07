import { IsString, IsNotEmpty, IsNumber, IsInt, IsOptional, IsBoolean, IsArray, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAccessoryDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsNotEmpty() category: string;
  @IsNumber() @Type(() => Number) @Min(0) price: number;
  @IsInt() @Type(() => Number) @Min(0) quantity: number;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsArray() images?: string[];
  @IsOptional() @IsBoolean() @Type(() => Boolean) is_active?: boolean;
}

export class UpdateAccessoryDto extends CreateAccessoryDto {}
