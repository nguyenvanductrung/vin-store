ALTER TABLE "valuations"
ADD COLUMN "document_type" TEXT;

-- Restore the official VinFast product photos used by the catalogue seed for
-- new motorcycles that were left with the generic placeholder image.
UPDATE "motorcycles"
SET
  "images" = CASE "slug"
    WHEN 'vinfast-theon-s' THEN ARRAY['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dwb5cc76d5/images/PDP/theon-s/theon-s-red.webp']::text[]
    WHEN 'vinfast-vento-s' THEN ARRAY['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dwe2e50cf6/images/PDP/vento-s/vento-s-black.webp']::text[]
    WHEN 'vinfast-klara-s-2022' THEN ARRAY['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dwec55761a/images/PDP/klara-s/klara-s-white.webp']::text[]
    WHEN 'vinfast-feliz-s' THEN ARRAY['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dwb7095c96/images/PDP/feliz-s/feliz-s-green.webp']::text[]
    WHEN 'vinfast-evo200-lite' THEN ARRAY['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw6e5fbb4e/images/PDP/evo200/evo200-white.webp']::text[]
    WHEN 'vinfast-evo200' THEN ARRAY['https://shop.vinfastauto.com/on/demandware.static/-/Sites-app_vinfast_vn-Library/vi_VN/dw6e5fbb4e/images/PDP/evo200/evo200-yellow.webp']::text[]
    ELSE "images"
  END,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "type" = 'new'
  AND "images" = ARRAY['/default-bike.png']::text[]
  AND "slug" IN (
    'vinfast-theon-s',
    'vinfast-vento-s',
    'vinfast-klara-s-2022',
    'vinfast-feliz-s',
    'vinfast-evo200-lite',
    'vinfast-evo200'
  );
