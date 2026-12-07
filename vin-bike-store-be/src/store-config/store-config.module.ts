import { Module } from '@nestjs/common';
import { StoreConfigService } from './store-config.service';
import { StoreConfigController } from './store-config.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [StoreConfigController],
  providers: [StoreConfigService],
  exports: [StoreConfigService],
})
export class StoreConfigModule {}
