import { IsArray, IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateArticleDto {
  @IsString() @IsNotEmpty() @MaxLength(180)
  title: string;

  @IsString() @IsNotEmpty()
  content: string;

  @IsOptional() @IsString() @MaxLength(320)
  excerpt?: string;

  @IsOptional() @IsUrl({ require_tld: false })
  thumbnail?: string;

  @IsOptional() @IsString() @MaxLength(180)
  thumbnailAlt?: string;

  @IsOptional() @IsString() @MaxLength(80)
  category?: string;

  @IsOptional() @IsArray() @IsString({ each: true })
  tags?: string[];

  @IsOptional() @IsString() @MaxLength(80)
  author?: string;

  @IsOptional() @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED'])
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

  @IsOptional() @IsBoolean()
  featured?: boolean;

  @IsOptional() @IsString() @MaxLength(60)
  seoTitle?: string;

  @IsOptional() @IsString() @MaxLength(160)
  seoDescription?: string;

  @IsOptional() @IsUrl({ require_tld: false })
  canonicalUrl?: string;

  @IsOptional() @IsString() @MaxLength(180)
  slug?: string;
}
