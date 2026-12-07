import { Controller, Post, Delete, Put, Body, UseInterceptors, UploadedFile, UploadedFiles, BadRequestException, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles, RolesGuard } from '../auth/roles';
import { FilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { deleteLocalUpload, replaceLocalUpload, saveLocalUpload } from '../storage/local-upload';

@ApiTags('Tải lên (Upload)')
@Controller('upload')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class UploadController {
  @ApiOperation({ summary: 'Tải lên nhiều ảnh' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @Post()
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Chỉ hỗ trợ file ảnh'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  async uploadFiles(@UploadedFiles() files: Express.Multer.File[]) {
    const urls = [];
    for (const file of files) {
      urls.push(await saveLocalUpload(file));
    }

    return { urls };
  }

  @ApiOperation({ summary: 'Xóa ảnh' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL của ảnh cần xóa',
        },
      },
      required: ['url'],
    },
  })
  @Delete()
  async deleteFile(@Body('url') url: string) {
    if (!url) {
      throw new BadRequestException('Yêu cầu cung cấp url của ảnh cần xóa');
    }

    const deleted = await deleteLocalUpload(url);
    return {
      success: true,
      message: deleted ? 'Xóa ảnh thành công' : 'Ảnh ngoài thư mục local không bị xóa',
    };
  }

  @ApiOperation({ summary: 'Thay thế (sửa) ảnh' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        oldUrl: {
          type: 'string',
          description: 'URL của ảnh cũ cần thay thế',
        },
        file: {
          type: 'string',
          format: 'binary',
          description: 'File ảnh mới',
        },
      },
      required: ['oldUrl', 'file'],
    },
  })
  @Put()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Chỉ hỗ trợ file ảnh'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  async replaceFile(
    @Body('oldUrl') oldUrl: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!oldUrl) {
      throw new BadRequestException('Yêu cầu cung cấp oldUrl');
    }
    if (!file) {
      throw new BadRequestException('Yêu cầu cung cấp file mới');
    }

    const url = await replaceLocalUpload(file, oldUrl);
    return { success: true, message: 'Thay thế ảnh thành công', url };
  }
}
