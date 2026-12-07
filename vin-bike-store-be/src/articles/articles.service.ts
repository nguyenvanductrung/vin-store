import { Injectable, NotFoundException } from '@nestjs/common';
import { ArticleStatus, Prisma } from '@prisma/client';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { PrismaService } from '../prisma/prisma.service';

type PublicListQuery = { page?: string; limit?: string; category?: string; q?: string };
type AdminListQuery = { page?: string; limit?: string; status?: string; q?: string };

@Injectable()
export class ArticlesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateArticleDto) {
    const slug = await this.uniqueSlug(dto.slug || dto.title);
    const status = dto.status || ArticleStatus.DRAFT;
    return this.prisma.article.create({
      data: {
        ...this.toArticleData(dto),
        title: dto.title.trim(),
        content: dto.content,
        slug,
        status,
        publishedAt: status === ArticleStatus.PUBLISHED ? new Date() : undefined,
      },
    });
  }

  async findAll(query: PublicListQuery) {
    const { skip, take, page } = this.pagination(query.page, query.limit, 9);
    const where: Prisma.ArticleWhereInput = {
      status: ArticleStatus.PUBLISHED,
      deletedAt: null,
      publishedAt: { lte: new Date() },
      ...(query.category ? { category: query.category } : {}),
      ...(query.q ? { OR: [
        { title: { contains: query.q, mode: 'insensitive' } },
        { excerpt: { contains: query.q, mode: 'insensitive' } },
        { content: { contains: query.q, mode: 'insensitive' } },
      ] } : {}),
    };
    const [data, total, categories] = await Promise.all([
      this.prisma.article.findMany({ where, orderBy: [{ featured: 'desc' }, { publishedAt: 'desc' }], skip, take }),
      this.prisma.article.count({ where }),
      this.prisma.article.findMany({
        where: { status: ArticleStatus.PUBLISHED, deletedAt: null, publishedAt: { lte: new Date() } },
        select: { category: true }, distinct: ['category'], orderBy: { category: 'asc' },
      }),
    ]);
    return { data, meta: { page, limit: take, total, totalPages: Math.max(1, Math.ceil(total / take)) }, categories: categories.map((item) => item.category) };
  }

  async findAllAdmin(query: AdminListQuery) {
    const { skip, take, page } = this.pagination(query.page, query.limit, 20);
    const validStatus = Object.values(ArticleStatus).includes(query.status as ArticleStatus) ? query.status as ArticleStatus : undefined;
    const where: Prisma.ArticleWhereInput = {
      deletedAt: null,
      ...(validStatus ? { status: validStatus } : {}),
      ...(query.q ? { OR: [
        { title: { contains: query.q, mode: 'insensitive' } },
        { excerpt: { contains: query.q, mode: 'insensitive' } },
      ] } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.article.findMany({ where, orderBy: { updatedAt: 'desc' }, skip, take }),
      this.prisma.article.count({ where }),
    ]);
    return { data, meta: { page, limit: take, total, totalPages: Math.max(1, Math.ceil(total / take)) } };
  }

  async findOne(slug: string) {
    const article = await this.prisma.article.findFirst({
      where: { slug, status: ArticleStatus.PUBLISHED, deletedAt: null, publishedAt: { lte: new Date() } },
    });
    if (!article) throw new NotFoundException('Không tìm thấy bài viết');
    return article;
  }

  async findOneAdmin(id: number) {
    const article = await this.prisma.article.findFirst({ where: { id, deletedAt: null } });
    if (!article) throw new NotFoundException('Không tìm thấy bài viết');
    return article;
  }

  async findFeatured() {
    return this.prisma.article.findFirst({
      where: { status: ArticleStatus.PUBLISHED, featured: true, deletedAt: null, publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: 'desc' },
    });
  }

  async findRelated(slug: string) {
    const article = await this.findOne(slug);
    return this.prisma.article.findMany({
      where: {
        id: { not: article.id }, status: ArticleStatus.PUBLISHED, deletedAt: null, publishedAt: { lte: new Date() },
        OR: [{ category: article.category }, { tags: { hasSome: article.tags } }],
      },
      orderBy: { publishedAt: 'desc' }, take: 3,
    });
  }

  async recordView(slug: string) {
    const article = await this.findOne(slug);
    return this.prisma.article.update({ where: { id: article.id }, data: { viewCount: { increment: 1 } }, select: { viewCount: true } });
  }

  async update(id: number, dto: UpdateArticleDto) {
    const existing = await this.findOneAdmin(id);
    const data = this.toArticleData(dto);
    if (dto.slug) data.slug = await this.uniqueSlug(dto.slug, id);
    if (dto.status === ArticleStatus.PUBLISHED && existing.status !== ArticleStatus.PUBLISHED) data.publishedAt = new Date();
    return this.prisma.article.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOneAdmin(id);
    return this.prisma.article.update({ where: { id }, data: { deletedAt: new Date(), featured: false } });
  }

  private toArticleData(dto: Partial<CreateArticleDto>): Partial<Prisma.ArticleCreateInput> {
    const content = dto.content || '';
    const plainText = this.plainText(content);
    return {
      ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
      ...(dto.content !== undefined ? { content } : {}),
      ...(dto.excerpt !== undefined ? { excerpt: dto.excerpt.trim() || plainText.slice(0, 240) } : {}),
      ...(dto.thumbnail !== undefined ? { thumbnail: dto.thumbnail || null } : {}),
      ...(dto.thumbnailAlt !== undefined ? { thumbnailAlt: dto.thumbnailAlt || null } : {}),
      ...(dto.category !== undefined ? { category: dto.category.trim() || 'Tin tức' } : {}),
      ...(dto.tags !== undefined ? { tags: dto.tags.map((tag) => tag.trim()).filter(Boolean) } : {}),
      ...(dto.author !== undefined ? { author: dto.author.trim() || 'Xe Điện Phương Anh' } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.featured !== undefined ? { featured: dto.featured } : {}),
      ...(dto.seoTitle !== undefined ? { seoTitle: dto.seoTitle.trim() || null } : {}),
      ...(dto.seoDescription !== undefined ? { seoDescription: dto.seoDescription.trim() || null } : {}),
      ...(dto.canonicalUrl !== undefined ? { canonicalUrl: dto.canonicalUrl || null } : {}),
      ...(dto.content !== undefined ? { readingTime: Math.max(1, Math.ceil(plainText.split(/\s+/).filter(Boolean).length / 220)) } : {}),
    };
  }

  private pagination(pageValue?: string, limitValue?: string, defaultLimit = 10) {
    const page = Math.max(1, Number.parseInt(pageValue || '1', 10) || 1);
    const take = Math.min(100, Math.max(1, Number.parseInt(limitValue || String(defaultLimit), 10) || defaultLimit));
    return { page, take, skip: (page - 1) * take };
  }

  private async uniqueSlug(value: string, exceptId?: number) {
    const base = this.slugify(value) || 'bai-viet';
    let candidate = base;
    let suffix = 2;
    while (await this.prisma.article.findFirst({ where: { slug: candidate, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } })) candidate = `${base}-${suffix++}`;
    return candidate;
  }

  private slugify(value: string) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-').replace(/^-|-$/g, '');
  }

  private plainText(value: string) {
    return value.replace(/<[^>]*>/g, ' ').replace(/[#*_>`]/g, ' ').replace(/\s+/g, ' ').trim();
  }
}
