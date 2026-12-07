import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';
import { AppointmentStatus, AppointmentType } from '@prisma/client';

export class CreateAppointmentDto {
  @IsString() @MaxLength(120)
  name: string;
  @IsString() @Matches(/^\+?[0-9\s().-]{8,20}$/)
  phone: string;
  @IsEnum(AppointmentType)
  type: AppointmentType;
  @IsInt() @Min(1)
  motorcycleId: number;
  @IsDateString()
  scheduledAt: string;
}

export class UpdateAppointmentDto {
  @IsEnum(AppointmentStatus)
  status: AppointmentStatus;
  @IsOptional() @IsString() @MaxLength(1000)
  staffNote?: string;
}
