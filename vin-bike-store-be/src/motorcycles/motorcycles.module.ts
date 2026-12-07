import { Module } from '@nestjs/common';
import { MotorcyclesController, AdminNewMotorcyclesController, AdminOldMotorcyclesController } from './motorcycles.controller';
import { MotorcyclesService } from './motorcycles.service';

@Module({
  controllers: [MotorcyclesController, AdminNewMotorcyclesController, AdminOldMotorcyclesController],
  providers: [MotorcyclesService],
})
export class MotorcyclesModule {}
