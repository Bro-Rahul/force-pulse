-- Teams.address, Teams.teamBio and Teams.slug: all String, @Column(nullable = false).
-- Existing teams have none of these values, so they are backfilled before the
-- NOT NULL constraint applies; no column keeps a default afterwards, so new
-- rows must supply real values (Hibernate always does).

-- address / team_bio: existing teams get an empty string.
ALTER TABLE teams
    ADD COLUMN address  VARCHAR(255) NOT NULL DEFAULT '',
    ADD COLUMN team_bio VARCHAR(255) NOT NULL DEFAULT '';

ALTER TABLE teams
    ALTER COLUMN address  DROP DEFAULT,
    ALTER COLUMN team_bio DROP DEFAULT;

-- slug: @Column(nullable = false, unique = true). Existing teams get one derived
-- from their name, e.g. "Mumbai Strikers FC" -> "mumbai-strikers-fc".
ALTER TABLE teams
    ADD COLUMN slug VARCHAR(255);

UPDATE teams
SET slug = TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(name), '[^a-z0-9]+', '-', 'g'));

-- Distinct names can still map to the same slug ("Team A" / "team-a"), and a
-- name with no letters or digits maps to ''. Every team after the first (by id)
-- in such a group gets its id appended, so the unique constraint below holds.
UPDATE teams t
SET slug = CASE WHEN d.slug = '' THEN 'team-' || t.id ELSE d.slug || '-' || t.id END
FROM (
    SELECT id, slug,
           ROW_NUMBER() OVER (PARTITION BY slug ORDER BY id) AS rn
    FROM teams
) d
WHERE t.id = d.id
  AND (d.rn > 1 OR d.slug = '');

ALTER TABLE teams
    ALTER COLUMN slug SET NOT NULL,
    ADD CONSTRAINT uk_teams_slug UNIQUE (slug);
