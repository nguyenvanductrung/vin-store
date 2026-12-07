import { ArrayMaxSize, IsArray, IsIn, IsNotEmpty, IsOptional, IsString, ValidateIf, ValidateNested } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { BaseMotorcycleColorDto } from './base-motorcycle-color.dto';
import { trimString } from '../../common/color';

export class CreateBaseMotorcycleDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  name: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray() @ArrayMaxSize(100) @ValidateNested({ each: true })
  @Type(() => BaseMotorcycleColorDto)
  colors?: BaseMotorcycleColorDto[];

  @IsOptional() @IsString() @IsIn(['VinFast']) brand?: string;
  @IsOptional() @IsString() segment?: string;
  @IsOptional() @IsString() motor_type?: string;
  @IsOptional() @IsString() nominal_power?: string;
  @IsOptional() @IsString() max_power?: string;
  @IsOptional() @IsString() max_speed?: string;
  @IsOptional() @IsString() waterproofing?: string;
  @IsOptional() @IsString() battery_type?: string;
  @IsOptional() @IsString() battery_capacity?: string;
  @IsOptional() @IsString() range_per_charge?: string;
  @IsOptional() @IsString() charging_time?: string;
  @IsOptional() @IsString() dimensions?: string;
  @IsOptional() @IsString() weight?: string;
  @IsOptional() @IsString() seat_height?: string;
  @IsOptional() @IsString() trunk_volume?: string;
  @IsOptional() @IsString() brakes?: string;
  @IsOptional() @IsString() suspension?: string;
  @IsOptional() @IsString() lights?: string;
  @IsOptional() @IsString() description?: string;
}
