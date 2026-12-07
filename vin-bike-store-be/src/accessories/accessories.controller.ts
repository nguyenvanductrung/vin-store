import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles, RolesGuard } from '../auth/roles';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AccessoriesService } from './accessories.service';
import { CreateAccessoryDto, UpdateAccessoryDto } from './dto/accessory.dto';

@ApiTags('Phụ kiện (Accessories)')
@Controller('accessories')
export class AccessoriesController {
  constructor(private readonly service: AccessoriesService) {}

  @ApiOperation({ summary: 'Lấy danh sách phụ kiện' })
  @Get()
  findAll(@Query('category') category?: string) {
    return this.service.findAll(category);
  }

  @ApiOperation({ summary: 'Lấy chi tiết phụ kiện' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}

@ApiTags('Quản trị Phụ kiện (Admin Accessories)')
@ApiBearerAuth()
@Controller('admin/accessories')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class AdminAccessoriesController {
  constructor(private readonly service: AccessoriesService) {}

  @ApiOperation({ summary: 'Lấy danh sách phụ kiện (Admin)' })
  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 5;
    return this.service.findAllAdmin(pageNumber, limitNumber);
  }

  @ApiOperation({ summary: 'Thêm mới phụ kiện' })
  @Post()
  create(@Body() dto: CreateAccessoryDto) { return this.service.create(dto); }

  @ApiOperation({ summary: 'Cập nhật phụ kiện' })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAccessoryDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'Xóa phụ kiện' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
}
