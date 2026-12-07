-- New models are ordered from the VinFast dealer when not physically in stock.
-- Prices below are VinFast's July 2026 MSRP with battery included (VAT included).
INSERT INTO "base_motorcycles" ("name", "slug", "brand", "segment", "battery_type")
VALUES
  ('VinFast Amio', 'vinfast-amio', 'VinFast', 'Phổ thông', NULL),
  ('VinFast Amio S', 'vinfast-amio-s', 'VinFast', 'Phổ thông', NULL),
  ('VinFast Amio S2', 'vinfast-amio-s2', 'VinFast', 'Phổ thông', NULL),
  ('VinFast Flazz', 'vinfast-flazz', 'VinFast', 'Phổ thông', 'LFP'),
  ('VinFast ZGoo', 'vinfast-zgoo', 'VinFast', 'Phổ thông', 'LFP'),
  ('VinFast Evo Lite', 'vinfast-evo-lite', 'VinFast', 'Phổ thông', NULL),
  ('VinFast Flazz Max', 'vinfast-flazz-max', 'VinFast', 'Phổ thông', NULL),
  ('VinFast Evo', 'vinfast-evo', 'VinFast', 'Phổ thông', NULL),
  ('VinFast Evo Grand', 'vinfast-evo-grand', 'VinFast', 'Phổ thông', 'LFP'),
  ('VinFast Evo Grand Lite', 'vinfast-evo-grand-lite', 'VinFast', 'Phổ thông', 'LFP'),
  ('VinFast Evo Lite Neo', 'vinfast-evo-lite-neo', 'VinFast', 'Phổ thông', 'Ắc quy chì'),
  ('VinFast Feliz 2025', 'vinfast-feliz-2025', 'VinFast', 'Trung cấp', 'LFP'),
  ('VinFast Feliz II', 'vinfast-feliz-ii', 'VinFast', 'Trung cấp', NULL),
  ('VinFast Kyo', 'vinfast-kyo', 'VinFast', 'Trung cấp', 'LFP'),
  ('VinFast Vero X', 'vinfast-vero-x', 'VinFast', 'Cao cấp', 'LFP'),
  ('VinFast Viper', 'vinfast-viper', 'VinFast', 'Cao cấp', NULL),
  ('VinFast Kinet', 'vinfast-kinet', 'VinFast', 'Cao cấp', NULL),
  ('VinFast Evo200', 'vinfast-evo200', 'VinFast', 'Phổ thông', 'LFP'),
  ('VinFast Feliz S', 'vinfast-feliz-s', 'VinFast', 'Trung cấp', 'LFP'),
  ('VinFast Vento S', 'vinfast-vento-s', 'VinFast', 'Cao cấp', 'LFP'),
  ('VinFast Theon S', 'vinfast-theon-s', 'VinFast', 'Cao cấp', 'LFP')
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "brand" = EXCLUDED."brand",
  "segment" = EXCLUDED."segment",
  "battery_type" = COALESCE(EXCLUDED."battery_type", "base_motorcycles"."battery_type");

-- The previous sample listings used rental-battery prices and invented stock counts.
-- Keep their records but correct the listed MSRP and make actual store stock unknown/zero.
UPDATE "motorcycles"
SET
  "price" = CASE "slug"
    WHEN 'vinfast-evo200' THEN 22000000
    WHEN 'vinfast-evo200-lite' THEN 22000000
    WHEN 'vinfast-feliz-s' THEN 29700000
    WHEN 'vinfast-vento-s' THEN 49200000
    WHEN 'vinfast-theon-s' THEN 56900000
    WHEN 'vinfast-klara-s-2022' THEN 24250000
    ELSE "price"
  END,
  "battery_option" = 'Kèm pin',
  "quantity" = 0,
  "stock_status" = CASE WHEN "slug" = 'vinfast-klara-s-2022' THEN 'sold'::"StockStatus" ELSE 'available'::"StockStatus" END,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "type" = 'new'::"MotorcycleType"
  AND "slug" IN (
    'vinfast-evo200',
    'vinfast-evo200-lite',
    'vinfast-feliz-s',
    'vinfast-vento-s',
    'vinfast-theon-s',
    'vinfast-klara-s-2022'
  );

-- Keep the discontinued Klara S (2022) for admin history, but do not advertise it
-- as a new model that the store can order.

INSERT INTO "motorcycles" (
  "name", "slug", "type", "year", "color", "price", "battery_option",
  "license_required", "base_motorcycle_id", "quantity", "stock_status",
  "description", "images", "is_featured", "updatedAt"
)
SELECT
  listing.name,
  listing.slug,
  'new'::"MotorcycleType",
  2026,
  'Đang cập nhật',
  listing.price,
  'Kèm pin',
  listing.license_required,
  base.id,
  0,
  'available'::"StockStatus",
  'Xe mới VinFast. Giá tham khảo là MSRP kèm pin theo chính sách VinFast tháng 07/2026 (đã gồm VAT 8%). Có thể đặt từ đại lý khi cửa hàng chưa có xe sẵn; vui lòng liên hệ để xác nhận màu xe, giá và thời gian nhận.',
  ARRAY[listing.image]::text[],
  listing.is_featured,
  CURRENT_TIMESTAMP
FROM (VALUES
  ('VinFast Amio', 'vinfast-amio', 11600000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio/hinh-anh-vinfast-amio-hero-text-logo.webp'),
  ('VinFast Amio S', 'vinfast-amio-s', 11600000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio-s/hinh-anh-vinfast-amio-s-hero-text-logo.webp'),
  ('VinFast Amio S2', 'vinfast-amio-s2', 12000000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio-s2/hinh-anh-amio-s2-hero-text-logo.webp'),
  ('VinFast Flazz', 'vinfast-flazz', 14200000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/flazz/hinh-anh-vinfast-flazz-hero-text-logo.webp'),
  ('VinFast ZGoo', 'vinfast-zgoo', 13300000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/zgoo/hinh-anh-vinfast-zgoo-hero-text-logo.webp'),
  ('VinFast Evo Lite', 'vinfast-evo-lite', 18900000::numeric, false, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-lite/hinh-anh-xe-vinfast-evo-lite-logo-ten-xe-desktop.webp'),
  ('VinFast Flazz Max', 'vinfast-flazz-max', 17300000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/flazz-max/hinh-anh-vinfast-flazz-max-hero-text-logo.webp'),
  ('VinFast Evo', 'vinfast-evo', 24100000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo/hinh-anh-vinfast-evo-hero-text-logo.webp'),
  ('VinFast Evo Grand', 'vinfast-evo-grand', 22500000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand/hinh-anh-vinfast-evo-grand-hero-text-logo.webp'),
  ('VinFast Evo Grand Lite', 'vinfast-evo-grand-lite', 16500000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand-lite/hinh-anh-vinfast-evo-grand-lite-hero-text-logo.webp'),
  ('VinFast Evo Lite Neo', 'vinfast-evo-lite-neo', 14400000::numeric, false, false, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-lite-neo/hinh-anh-xe-vinfast-evo-lite-neo-logo-ten-xe-desktop.webp'),
  ('VinFast Feliz 2025', 'vinfast-feliz-2025', 26000000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/feliz-2025/hinh-anh-vinfast-feliz-2025-hero-text-logo.webp'),
  ('VinFast Feliz II', 'vinfast-feliz-ii', 28700000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/feliz-ii/hinh-anh-vinfast-feliz-ii-hero-text-logo.webp'),
  ('VinFast Kyo', 'vinfast-kyo', 35300000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/kyo/hinh-anh-vinfast-kyo-hero-text-logo.webp'),
  ('VinFast Vero X', 'vinfast-vero-x', 34900000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/vero-x/hinh-anh-vinfast-vero-x-hero-text-logo.webp'),
  ('VinFast Viper', 'vinfast-viper', 40600000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/viper/hinh-anh-vinfast-viper-hero-text-logo.webp'),
  ('VinFast Kinet', 'vinfast-kinet', 49900000::numeric, true, true, 'https://static-cms-prod.vinfastauto.com/statics/e-scooter/kinet/hinh-anh-vinfast-kinet-hero-text-logo.webp')
) AS listing(name, slug, price, license_required, is_featured, image)
JOIN "base_motorcycles" AS base ON base.slug = listing.slug
ON CONFLICT ("slug") DO NOTHING;
