-- Fractional-indexing keys must be compared bytewise (e.g. "Zz" < "a0").
-- PostgreSQL's default locale collation is case-insensitive-ish, so pin the
-- position columns to the C collation to keep board and card ordering correct.
ALTER TABLE "List" ALTER COLUMN "position" TYPE text COLLATE "C";
ALTER TABLE "Card" ALTER COLUMN "position" TYPE text COLLATE "C";
