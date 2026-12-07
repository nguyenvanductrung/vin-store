-- Preserve contact records while removing the retired financing request type.
-- Financing notes are intentionally cleared before the enum is replaced.
UPDATE "leads"
SET
  "type" = 'consultation',
  "note" = NULL
WHERE "type" = 'installment_request';

ALTER TABLE "leads" ALTER COLUMN "type" DROP DEFAULT;

CREATE TYPE "LeadType_new" AS ENUM ('consultation', 'reservation');

ALTER TABLE "leads"
ALTER COLUMN "type" TYPE "LeadType_new"
USING ("type"::text::"LeadType_new");

DROP TYPE "LeadType";
ALTER TYPE "LeadType_new" RENAME TO "LeadType";

ALTER TABLE "leads"
ALTER COLUMN "type" SET DEFAULT 'consultation';
