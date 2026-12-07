-- CreateEnum
CREATE TYPE "MotorcycleType" AS ENUM ('new', 'old');

-- CreateEnum
CREATE TYPE "StockStatus" AS ENUM ('available', 'sold');

-- CreateEnum
CREATE TYPE "LeadType" AS ENUM ('consultation', 'reservation', 'installment_request');

-- CreateEnum
CREATE TYPE "ValuationStatus" AS ENUM ('pending', 'reviewed', 'contacted');

-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "base_motorcycles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "brand" TEXT NOT NULL DEFAULT 'VinFast',
    "segment" TEXT,
    "motor_type" TEXT,
    "nominal_power" TEXT,
    "max_power" TEXT,
    "max_speed" TEXT,
    "waterproofing" TEXT,
    "battery_type" TEXT,
    "battery_capacity" TEXT,
    "range_per_charge" TEXT,
    "charging_time" TEXT,
    "dimensions" TEXT,
    "weight" TEXT,
    "seat_height" TEXT,
    "trunk_volume" TEXT,
    "brakes" TEXT,
    "suspension" TEXT,
    "lights" TEXT,
    "description" TEXT,

    CONSTRAINT "base_motorcycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "motorcycles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "MotorcycleType" NOT NULL,
    "year" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "price" DECIMAL(12,0) NOT NULL,
    "original_price" DECIMAL(12,0),
    "battery_option" TEXT,
    "license_required" BOOLEAN NOT NULL DEFAULT false,
    "base_motorcycle_id" INTEGER NOT NULL,
    "license_plate" TEXT,
    "odo" INTEGER,
    "condition_status" TEXT,
    "stock_status" "StockStatus" NOT NULL DEFAULT 'available',
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT,
    "images" TEXT[],
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "motorcycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "motorcycle_colors" (
    "id" SERIAL NOT NULL,
    "motorcycle_id" INTEGER NOT NULL,
    "hex_code" TEXT NOT NULL,
    "color_name" TEXT NOT NULL,
    "price" DECIMAL(12,0) NOT NULL,
    "original_price" DECIMAL(12,0),
    "image" TEXT,

    CONSTRAINT "motorcycle_colors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accessories" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "price" DECIMAL(12,0) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT,
    "images" TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accessories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "valuations" (
    "id" SERIAL NOT NULL,
    "brand_model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "odo_range" TEXT NOT NULL,
    "condition" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "note" TEXT,
    "images" TEXT[],
    "status" "ValuationStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "valuations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_users" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL,
    "thumbnail" TEXT,
    "thumbnailAlt" TEXT,
    "category" TEXT NOT NULL DEFAULT 'Tin tức',
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "author" TEXT NOT NULL DEFAULT 'Xe Điện Phương Anh',
    "status" "ArticleStatus" NOT NULL DEFAULT 'PUBLISHED',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "canonicalUrl" TEXT,
    "readingTime" INTEGER NOT NULL DEFAULT 1,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_config" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "phone" TEXT,
    "zaloUrl" TEXT,
    "facebookUrl" TEXT,
    "address" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leads" (
    "id" SERIAL NOT NULL,
    "type" "LeadType" NOT NULL DEFAULT 'consultation',
    "note" TEXT,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "base_motorcycles_slug_key" ON "base_motorcycles"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "motorcycles_slug_key" ON "motorcycles"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "accessories_slug_key" ON "accessories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_username_key" ON "admin_users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "articles_slug_key" ON "articles"("slug");

-- CreateIndex
CREATE INDEX "articles_status_publishedAt_idx" ON "articles"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "articles_category_idx" ON "articles"("category");

-- AddForeignKey
ALTER TABLE "motorcycles" ADD CONSTRAINT "motorcycles_base_motorcycle_id_fkey" FOREIGN KEY ("base_motorcycle_id") REFERENCES "base_motorcycles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "motorcycle_colors" ADD CONSTRAINT "motorcycle_colors_motorcycle_id_fkey" FOREIGN KEY ("motorcycle_id") REFERENCES "motorcycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
