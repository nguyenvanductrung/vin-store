import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles, RolesGuard } from '../auth/roles';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

@ApiTags('Bài viết (Articles)')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @ApiOperation({ summary: 'Thêm bài viết mới' })
  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  create(@Body() createArticleDto: CreateArticleDto) {
    return this.articlesService.create(createArticleDto);
  }

  @ApiOperation({ summary: 'Lấy danh sách bài viết' })
  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('category') category?: string, @Query('q') q?: string) {
    return this.articlesService.findAll({ page, limit, category, q });
  }

  @ApiOperation({ summary: 'Lấy danh sách bài viết cho quản trị viên' })
  @Get('admin')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  findAllAdmin(@Query('page') page?: string, @Query('limit') limit?: string, @Query('status') status?: string, @Query('q') q?: string) {
    return this.articlesService.findAllAdmin({ page, limit, status, q });
  }

  @ApiOperation({ summary: 'Lấy một bài viết cho quản trị viên' })
  @Get('admin/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  findOneAdmin(@Param('id') id: string) {
    return this.articlesService.findOneAdmin(+id);
  }

  @ApiOperation({ summary: 'Lấy bài viết nổi bật' })
  @Get('featured')
  featured() {
    return this.articlesService.findFeatured();
  }

  @ApiOperation({ summary: 'Lấy bài viết liên quan' })
  @Get('related/:slug')
  related(@Param('slug') slug: string) {
    return this.articlesService.findRelated(slug);
  }

  @ApiOperation({ summary: 'Lấy chi tiết bài viết theo slug' })
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.articlesService.findOne(slug);
  }

  @ApiOperation({ summary: 'Cập nhật bài viết' })
  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  update(@Param('id') id: string, @Body() updateArticleDto: UpdateArticleDto) {
    return this.articlesService.update(+id, updateArticleDto);
  }

  @ApiOperation({ summary: 'Xóa bài viết' })
  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.articlesService.remove(+id);
  }

  @ApiOperation({ summary: 'Ghi nhận một lượt đọc bài viết' })
  @Post(':slug/view')
  recordView(@Param('slug') slug: string) {
    return this.articlesService.recordView(slug);
  }
}
