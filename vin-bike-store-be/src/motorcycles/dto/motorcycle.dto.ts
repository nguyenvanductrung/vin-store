import { IsString, IsNumber, IsOptional, IsEnum, IsBoolean, IsArray, IsInt, Min, Max, ValidateNested, Length, Matches, ArrayMaxSize, ValidateIf, MaxLength } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { MotorcycleType, StockStatus } from '@prisma/client';
import { trimString } from '../../common/color';

export class CreateMotorcycleColorDto {
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  battery_option?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsString()
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'Mã màu phải có dạng #RRGGBB.' })
  hex_code: string;

  @Transform(trimString)
  @IsString()
  @Length(1, 100)
  color_name: string;

  @IsNumber()
  @IsInt() @Min(1) @Max(999_999_999_999)
  price: number;

  @IsOptional()
  @IsNumber()
  @IsInt() @Min(1) @Max(999_999_999_999)
  original_price?: number | null;

  @IsOptional()
  @IsString()
  image?: string;
}

export class CreateMotorcycleDto {
  @IsString()
  name: string;

  @IsNumber()
  base_motorcycle_id: number;

  @IsEnum(MotorcycleType)
  type: MotorcycleType;

  @IsNumber()
  year: number;

  @IsString()
  color: string;

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsNumber()
  original_price?: number;

  @IsOptional()
  @IsString()
  battery_option?: string;

  @IsOptional()
  @IsBoolean()
  license_required?: boolean;

  @IsOptional()
  @IsEnum(StockStatus)
  stock_status?: StockStatus;

  // Xe cu
  @IsOptional()
  @IsString()
  license_plate?: string;

  @IsOptional()
  @IsNumber()
  odo?: number;

  @IsOptional()
  @IsString()
  condition_status?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CreateMotorcycleColorDto)
  colors?: CreateMotorcycleColorDto[];
}

export class UpdateMotorcycleDto extends CreateMotorcycleDto {}

export class FilterMotorcycleDto {
  @IsOptional()
  @IsEnum(MotorcycleType)
  type?: MotorcycleType;

  @IsOptional()
  @IsString()
  brand_model?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  license_required?: boolean;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  min_price?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  max_price?: number;

  @IsOptional()
  @IsString()
  segment?: string;

  @IsOptional()
  @IsString()
  battery_type?: string;
}

export class AdjustInventoryDto {
  @IsNumber() @IsInt() @Min(0)
  quantity: number;

  @IsOptional() @IsNumber() @IsInt() @Min(1)
  motorcycleColorId?: number;

  @Transform(trimString)
  @IsString() @Length(3, 300)
  reason: string;
}

export class SetDiscontinuedDto {
  @IsBoolean()
  isDiscontinued: boolean;
}
