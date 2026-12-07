-- Add the three models currently listed by VinFast that were missing from the
-- shop catalog. These are catalog entries only, never stock units.
INSERT INTO "base_motorcycles" ("name", "slug", "brand", "segment")
VALUES
  ('VinFast Evo Grand Limited', 'vinfast-evo-grand-limited', 'VinFast', 'Phổ thông'),
  ('VinFast Evo Grand Premia', 'vinfast-evo-grand-premia', 'VinFast', 'Phổ thông'),
  ('VinFast VF DrgnFly', 'vinfast-vf-drgnfly', 'VinFast', 'Phổ thông')
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "brand" = EXCLUDED."brand",
  "segment" = EXCLUDED."segment";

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
  'Giá từ VinFast',
  listing.license_required,
  base.id,
  0,
  'available'::"StockStatus",
  listing.description,
  ARRAY[listing.image]::text[],
  false,
  CURRENT_TIMESTAMP
FROM (VALUES
  (
    'VinFast Evo Grand Limited',
    'vinfast-evo-grand-limited',
    29900000::numeric,
    true,
    'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand-limited-1501220926/hinh-anh-evo-grand-limited-intro-front-view-v3-desktop-20260922.webp',
    'Giá khởi điểm tham khảo theo website VinFast; cấu hình pin, màu xe, giá chốt và thời gian nhận cần được cửa hàng xác nhận. Danh mục mẫu xe, chưa khai báo tồn kho.'
  ),
  (
    'VinFast Evo Grand Premia',
    'vinfast-evo-grand-premia',
    27900000::numeric,
    true,
    'https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand-premia/hinh-anh-vinfast-evo-grand-premia-mau-nau-mobile.webp',
    'Giá khởi điểm tham khảo theo website VinFast; cấu hình pin, màu xe, giá chốt và thời gian nhận cần được cửa hàng xác nhận. Danh mục mẫu xe, chưa khai báo tồn kho.'
  ),
  (
    'VinFast VF DrgnFly',
    'vinfast-vf-drgnfly',
    18690000::numeric,
    false,
    'https://static-cms-prod.vinfastauto.com/statics/e-scooter/dragon-fly/mobile/hinh-anh-VinFast-Dragon-fly-product-summary.webp',
    'Xe đạp điện theo phân loại của VinFast. Giá khởi điểm tham khảo từ website VinFast; cửa hàng xác nhận giá và tình trạng đặt xe trước khi tư vấn. Danh mục mẫu xe, chưa khai báo tồn kho.'
  )
) AS listing(name, slug, price, license_required, image, description)
JOIN "base_motorcycles" AS base ON base.slug = listing.slug
ON CONFLICT ("slug") DO NOTHING;

-- Keep the user's selected pearl-white Kinet image when the database still
-- has the previous official red catalog photo; preserve any shop-uploaded art.
UPDATE "motorcycles"
SET
  "images" = ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/kinet/hinh-anh-vinfast-kinet-mau-trang-mobile.webp']::text[],
  "color" = 'Trắng Ngọc Trai',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'vinfast-kinet'
  AND "type" = 'new'::"MotorcycleType"
  AND "images" = ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/kinet/hinh-anh-vinfast-kinet-mau-do-mobile.webp']::text[];
