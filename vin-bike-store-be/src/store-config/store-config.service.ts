import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStoreConfigDto } from './dto/store-config.dto';

@Injectable()
export class StoreConfigService {
  constructor(private readonly prisma: PrismaService) {}

  async getConfig() {
    let config = await this.prisma.storeConfig.findUnique({
      where: { id: 1 },
    });

    if (!config) {
      config = await this.prisma.storeConfig.create({
        data: { id: 1 },
      });
    }

    return config;
  }

  async updateConfig(dto: UpdateStoreConfigDto) {
    const config = await this.getConfig();
    return this.prisma.storeConfig.update({
      where: { id: config.id },
      data: dto,
    });
  }
}
