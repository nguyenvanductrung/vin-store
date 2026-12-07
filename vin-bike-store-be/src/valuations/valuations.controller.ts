import { BadRequestException, Body, Controller, Get, Patch, Post, UploadedFiles, UseGuards, UseInterceptors, Param, ParseIntPipe, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles, RolesGuard } from '../auth/roles';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { saveLocalUpload } from '../storage/local-upload';
import { ValuationsService } from './valuations.service';
import { CreateValuationDto, UpdateValuationStatusDto } from './dto/valuation.dto';

@ApiTags('Định giá (Valuations)')
@Controller('valuations')
export class ValuationsController {
  constructor(private readonly service: ValuationsService) {}

  @ApiOperation({ summary: 'Tạo yêu cầu định giá mới' })
  @Post()
  create(@Body() dto: CreateValuationDto) { return this.service.create(dto); }

  @ApiOperation({ summary: 'Tải ảnh cho yêu cầu định giá' })
  @Post('images')
  @UseInterceptors(
    FilesInterceptor('files', 5, {
      storage: memoryStorage(),
      fileFilter: (_request, file, callback) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|webp)$/)) {
          callback(new BadRequestException('Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP'), false);
          return;
        }
        callback(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadImages(@UploadedFiles() files: Express.Multer.File[] = []) {
    if (!files.length) throw new BadRequestException('Cần tải lên ít nhất một ảnh');
    const urls = await Promise.all(files.map((file) => saveLocalUpload(file, 'valuations')));
    return { urls };
  }
}

@ApiTags('Quản trị Định giá (Admin Valuations)')
@ApiBearerAuth()
@Controller('admin/valuations')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('STAFF', 'ADMIN')
export class AdminValuationsController {
  constructor(private readonly service: ValuationsService) {}

  @ApiOperation({ summary: 'Lấy danh sách yêu cầu định giá' })
  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.service.findAll(Number(page) || 1, Number(limit) || 20);
  }

  @ApiOperation({ summary: 'Lấy chi tiết yêu cầu định giá' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  @ApiOperation({ summary: 'Cập nhật trạng thái định giá' })
  @Patch(':id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateValuationStatusDto) {
    return this.service.updateStatus(id, dto);
  }
}
