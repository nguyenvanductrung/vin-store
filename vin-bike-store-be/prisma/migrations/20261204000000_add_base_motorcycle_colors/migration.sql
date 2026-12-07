-- Additive schema change only: existing listings, prices and photos are retained.
CREATE TABLE "base_motorcycle_colors" (
    "id" SERIAL NOT NULL,
    "base_motorcycle_id" INTEGER NOT NULL,
    "color_name" TEXT NOT NULL,
    "color_key" TEXT NOT NULL,
    "hex_code" TEXT NOT NULL,
    "image" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "base_motorcycle_colors_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "base_motorcycle_colors_base_motorcycle_id_fkey"
      FOREIGN KEY ("base_motorcycle_id") REFERENCES "base_motorcycles"("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "base_motorcycle_colors_base_motorcycle_id_color_key_key"
ON "base_motorcycle_colors"("base_motorcycle_id", "color_key");
