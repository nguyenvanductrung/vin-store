import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
  UseGuards, ParseIntPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MotorcyclesService } from './motorcycles.service';
import { AdjustInventoryDto, CreateMotorcycleDto, FilterMotorcycleDto, SetDiscontinuedDto, UpdateMotorcycleDto } from './dto/motorcycle.dto';
import { MotorcycleType } from '@prisma/client';
import { Roles, RolesGuard, CurrentUser } from '../auth/roles';
import type { AuthPrincipal } from '../auth/auth.service';

// -------- PUBLIC --------
@ApiTags('Xe máy (Motorcycles)')
@Controller('motorcycles')
export class MotorcyclesController {
  constructor(private readonly service: MotorcyclesService) {}

  @ApiOperation({ summary: 'Lấy danh sách xe máy' })
  @Get()
  findAll(@Query() filter: FilterMotorcycleDto) {
    return this.service.findAll(filter);
  }

  @ApiOperation({ summary: 'Lấy danh sách xe máy nổi bật' })
  @Get('featured')
  findFeatured() {
    return this.service.findFeatured();
  }

  @ApiOperation({ summary: 'Lấy chi tiết xe máy theo slug' })
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.service.findBySlug(slug);
  }
}

// -------- ADMIN NEW BIKES (JWT protected) --------
@ApiTags('Quản trị Xe máy mới (Admin New Bikes)')
@ApiBearerAuth()
@Controller('admin/new-motorcycles')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class AdminNewMotorcyclesController {
  constructor(private readonly service: MotorcyclesService) {}

  @ApiOperation({ summary: 'Lấy danh sách xe máy mới' })
  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('stock') stock?: string
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 5;
    return this.service.findAllAdmin(pageNumber, limitNumber, { type: 'new', stock });
  }

  @ApiOperation({ summary: 'Lấy chi tiết xe máy mới' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'Thêm xe máy mới' })
  @Post()
  create(@Body() dto: CreateMotorcycleDto) {
    return this.service.create({ ...dto, type: MotorcycleType.new });
  }

  @ApiOperation({ summary: 'Cập nhật thông tin xe máy mới' })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMotorcycleDto) {
    return this.service.update(id, { ...dto, type: MotorcycleType.new });
  }

  @Patch(':id/inventory')
  adjustInventory(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number, @Body() dto: AdjustInventoryDto) {
    return this.service.adjustInventory(id, user.id, dto);
  }

  @Get(':id/inventory-history')
  inventoryHistory(@Param('id', ParseIntPipe) id: number, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.service.inventoryHistory(id, Number(page) || 1, Number(limit) || 50);
  }

  @Patch(':id/discontinued')
  discontinue(@Param('id', ParseIntPipe) id: number, @Body() dto: SetDiscontinuedDto) {
    return this.service.setDiscontinued(id, dto);
  }

  @ApiOperation({ summary: 'Xóa xe máy mới' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}

// -------- ADMIN OLD BIKES (JWT protected) --------
@ApiTags('Quản trị Xe máy cũ (Admin Old Bikes)')
@ApiBearerAuth()
@Controller('admin/old-motorcycles')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class AdminOldMotorcyclesController {
  constructor(private readonly service: MotorcyclesService) {}

  @ApiOperation({ summary: 'Lấy danh sách xe máy cũ' })
  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('stock') stock?: string
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 5;
    return this.service.findAllAdmin(pageNumber, limitNumber, { type: 'old', stock });
  }

  @ApiOperation({ summary: 'Lấy chi tiết xe máy cũ' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'Thêm xe máy cũ' })
  @Post()
  create(@Body() dto: CreateMotorcycleDto) {
    return this.service.create({ ...dto, type: MotorcycleType.old });
  }

  @ApiOperation({ summary: 'Cập nhật thông tin xe máy cũ' })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMotorcycleDto) {
    return this.service.update(id, { ...dto, type: MotorcycleType.old });
  }

  @Patch(':id/inventory')
  adjustInventory(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number, @Body() dto: AdjustInventoryDto) {
    return this.service.adjustInventory(id, user.id, dto);
  }

  @Get(':id/inventory-history')
  inventoryHistory(@Param('id', ParseIntPipe) id: number, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.service.inventoryHistory(id, Number(page) || 1, Number(limit) || 50);
  }

  @Patch(':id/discontinued')
  discontinue(@Param('id', ParseIntPipe) id: number, @Body() dto: SetDiscontinuedDto) {
    return this.service.setDiscontinued(id, dto);
  }

  @ApiOperation({ summary: 'Đánh dấu xe máy cũ đã bán' })
  @Patch(':id/sold')
  markAsSold(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number) {
    return this.service.markAsSold(id, user.id);
  }

  @ApiOperation({ summary: 'Xóa xe máy cũ' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
