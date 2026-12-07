import { Module } from '@nestjs/common';
import { BaseMotorcyclesService } from './base-motorcycles.service';
import { BaseMotorcyclesController } from './base-motorcycles.controller';

@Module({
  controllers: [BaseMotorcyclesController],
  providers: [BaseMotorcyclesService],
})
export class BaseMotorcyclesModule {}
