import { IsArray, IsEnum, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

const currentYear = new Date().getFullYear();

export class CreateValuationDto {
  @IsString() @IsNotEmpty() @Matches(/^VinFast\s+.+$/i) brand_model: string;
  @IsIn(['registration', 'factory_release']) document_type: 'registration' | 'factory_release';
  @IsInt() @Type(() => Number) @Min(2010) @Max(currentYear) year: number;
  @IsEnum(['0-5000', '5000-15000', '15000-30000', '30000+']) odo_range: string;
  @IsString() @IsNotEmpty() condition: string;
  @IsString() @IsNotEmpty() phone: string;
  @IsOptional() @IsString() note?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) images?: string[];
}

export class UpdateValuationStatusDto {
  @IsEnum(['pending', 'reviewed', 'contacted'])
  status: 'pending' | 'reviewed' | 'contacted';
}
