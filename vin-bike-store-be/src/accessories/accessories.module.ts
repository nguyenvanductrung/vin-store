import { Module } from '@nestjs/common';
import { AccessoriesController, AdminAccessoriesController } from './accessories.controller';
import { AccessoriesService } from './accessories.service';

@Module({
  controllers: [AccessoriesController, AdminAccessoriesController],
  providers: [AccessoriesService],
})
export class AccessoriesModule {}
