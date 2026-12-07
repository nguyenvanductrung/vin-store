import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { StoreConfigService } from './store-config.service';
import { UpdateStoreConfigDto } from './dto/store-config.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('store-config')
export class StoreConfigController {
  constructor(private readonly configService: StoreConfigService) {}

  @Get()
  getConfig() {
    return this.configService.getConfig();
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('admin')
  updateConfig(@Body() dto: UpdateStoreConfigDto) {
    return this.configService.updateConfig(dto);
  }
}
