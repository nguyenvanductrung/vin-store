import { PartialType } from '@nestjs/swagger';
import { CreateBaseMotorcycleDto } from './create-base-motorcycle.dto';

export class UpdateBaseMotorcycleDto extends PartialType(CreateBaseMotorcycleDto) {}
