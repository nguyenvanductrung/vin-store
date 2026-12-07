import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MotorcyclesModule } from './motorcycles/motorcycles.module';
import { AccessoriesModule } from './accessories/accessories.module';

import { ValuationsModule } from './valuations/valuations.module';
import { UploadModule } from './upload/upload.module';
import { ArticlesModule } from './articles/articles.module';
import { BaseMotorcyclesModule } from './base-motorcycles/base-motorcycles.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { StoreConfigModule } from './store-config/store-config.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    MotorcyclesModule,
    AccessoriesModule,

    ValuationsModule,
    UploadModule,
    ArticlesModule,
    BaseMotorcyclesModule,
    DashboardModule,
    StoreConfigModule,
  ],
})
export class AppModule {}
