import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { StoreConfigService } from './store-config.service';
import { UpdateStoreConfigDto } from './dto/store-config.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles, RolesGuard } from '../auth/roles';

@Controller('store-config')
export class StoreConfigController {
  constructor(private readonly configService: StoreConfigService) {}

  @Get()
  getConfig() {
    return this.configService.getConfig();
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  @Patch('admin')
  updateConfig(@Body() dto: UpdateStoreConfigDto) {
    return this.configService.updateConfig(dto);
  }
}
