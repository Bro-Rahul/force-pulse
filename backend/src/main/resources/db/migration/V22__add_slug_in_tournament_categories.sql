-- TournamentCategory.slug: String, @Column(nullable = false), unique within a
-- tournament. Different tournaments can use the same category slug.
ALTER TABLE tournament_categories
    ADD COLUMN slug VARCHAR(255);

-- Existing categories get a slug derived from their division name.
UPDATE tournament_categories
SET slug = TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(COALESCE(division_name, '')), '[^a-z0-9]+', '-', 'g'));

-- Distinct names can still map to the same slug ("Under 19" / "under-19"), and
-- a name without any letters or digits maps to ''. Add the id in those cases.
UPDATE tournament_categories tc
SET slug = CASE WHEN d.slug = '' THEN 'category-' || tc.id ELSE d.slug || '-' || tc.id END
FROM (
    SELECT id, slug,
           ROW_NUMBER() OVER (PARTITION BY tournament_id, slug ORDER BY id) AS rn
    FROM tournament_categories
) d
WHERE d.id = tc.id
  AND (d.rn > 1 OR d.slug = '');

ALTER TABLE tournament_categories
    ALTER COLUMN slug SET NOT NULL,
    ADD CONSTRAINT uk_tournament_categories_tournament_slug UNIQUE (tournament_id, slug);
