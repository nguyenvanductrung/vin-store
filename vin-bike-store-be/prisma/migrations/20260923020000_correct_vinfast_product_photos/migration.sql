-- Replace the wide VinFast hero/logo artwork with the product photos used on
-- the corresponding official product pages. Only touch rows that still have
-- one of the bad seed URLs, preserving any images the shop has since changed.
UPDATE "motorcycles"
SET
  "images" = CASE "slug"
    WHEN 'vinfast-amio' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio/hinh-anh-vinfast-amio-mau-do-mobile.webp']::text[]
    WHEN 'vinfast-amio-s' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio-s/hinh-anh-vinfast-amio-s-mau-trang-mobile.webp']::text[]
    WHEN 'vinfast-amio-s2' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/amio-s2/hinh-anh-amio-s2-mau-do-mobile.webp']::text[]
    WHEN 'vinfast-flazz' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/flazz/hinh-anh-vinfast-flazz-mau-do-mobile.webp']::text[]
    WHEN 'vinfast-zgoo' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/zgoo/hinh-anh-vinfast-zgoo-mau-xanh-la-cay-mobile.webp']::text[]
    WHEN 'vinfast-evo-lite' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-lite/hinh-anh-xe-vinfast-evo-lite-mau-do-mobile.webp']::text[]
    WHEN 'vinfast-flazz-max' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/flazz-max/hinh-anh-vinfast-flazz-max-mau-xanh-duong-mobile.webp']::text[]
    WHEN 'vinfast-evo' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo/hinh-anh-vinfast-evo-mau-do-mobile.webp']::text[]
    WHEN 'vinfast-evo-grand' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand/hinh-anh-vinfast-evo-grand-mau-do-goc-ngang-mobile.webp']::text[]
    WHEN 'vinfast-evo-grand-lite' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-grand-lite/hinh-anh-vinfast-evo-grand-lite-mau-tim-mobile.webp']::text[]
    WHEN 'vinfast-evo-lite-neo' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/evo-lite-neo/hinh-anh-vinfast-evo-lite-neo-mau-xanh-reu-goc-ngang-mobile.webp']::text[]
    WHEN 'vinfast-feliz-2025' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/feliz-2025/hinh-anh-vinfast-feliz-2025-mau-xanh-la-cay-mobile.webp']::text[]
    WHEN 'vinfast-feliz-ii' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/feliz-ii/hinh-anh-vinfast-feliz-ii-mau-do-mobile-20250910.webp']::text[]
    WHEN 'vinfast-kyo' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/kyo/hinh-anh-vinfast-kyo-mau-do-mobile.webp']::text[]
    WHEN 'vinfast-vero-x' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/vero-x/hinh-anh-vinfast-vero-x-mau-trang-mobile.webp']::text[]
    WHEN 'vinfast-viper' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/viper/hinh-anh-vinfast-viper-mau-do-mobile.webp']::text[]
    WHEN 'vinfast-kinet' THEN ARRAY['https://static-cms-prod.vinfastauto.com/statics/e-scooter/kinet/hinh-anh-vinfast-kinet-mau-do-mobile.webp']::text[]
    ELSE "images"
  END,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "type" = 'new'::"MotorcycleType"
  AND "slug" IN (
    'vinfast-amio',
    'vinfast-amio-s',
    'vinfast-amio-s2',
    'vinfast-flazz',
    'vinfast-zgoo',
    'vinfast-evo-lite',
    'vinfast-flazz-max',
    'vinfast-evo',
    'vinfast-evo-grand',
    'vinfast-evo-grand-lite',
    'vinfast-evo-lite-neo',
    'vinfast-feliz-2025',
    'vinfast-feliz-ii',
    'vinfast-kyo',
    'vinfast-vero-x',
    'vinfast-viper',
    'vinfast-kinet'
  )
  AND (
    "images"[1] ILIKE '%hero-text-logo%'
    OR "images"[1] ILIKE '%logo-ten-xe%'
  );
