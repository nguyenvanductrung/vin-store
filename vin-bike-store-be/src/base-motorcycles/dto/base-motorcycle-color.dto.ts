import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Length, Matches, MaxLength, Min } from 'class-validator';
import { trimString } from '../../common/color';

export class BaseMotorcycleColorDto {
  @IsOptional() @IsInt() @Min(1)
  id?: number;

  @Transform(trimString) @IsString() @Length(1, 100)
  color_name: string;

  @IsString() @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'Mã màu phải có dạng #RRGGBB.' })
  hex_code: string;

  @IsOptional() @IsString() @MaxLength(2048)
  image?: string | null;

  @IsOptional() @IsInt() @Min(0)
  sort_order?: number;

  @IsOptional() @IsBoolean()
  is_active?: boolean;
}
