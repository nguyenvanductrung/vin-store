import { Module } from '@nestjs/common';
import { ValuationsController, AdminValuationsController } from './valuations.controller';
import { ValuationsService } from './valuations.service';

@Module({
  controllers: [ValuationsController, AdminValuationsController],
  providers: [ValuationsService],
})
export class ValuationsModule {}
