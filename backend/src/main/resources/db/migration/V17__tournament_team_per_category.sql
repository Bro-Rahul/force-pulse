-- =====================================================================
-- V17__tournament_team_per_category.sql
--
-- tournament_team (models/tournaments/TournamentTeams.java) now records
-- which tournament category the team entered:
--   * new column tournament_category_id (NOT NULL, FK -> tournament_categories)
--   * UNIQUE (tournament_id, team_id) is replaced by
--     UNIQUE (tournament_category_id, team_id), so one team can enter many
--     categories of the same tournament, but each category only once
--
-- tournament_category_teams (TournamentCategoryAndTeams) is superseded by
-- tournament_team: its rows are copied over, then the table is dropped.
-- =====================================================================

-- 1. New column, nullable until it is backfilled.
ALTER TABLE tournament_team
    ADD COLUMN tournament_category_id BIGINT;

-- 2. Backfill existing tournament_team rows from tournament_category_teams
--    where the team is registered in exactly one category of that tournament.
UPDATE tournament_team tt
SET    tournament_category_id = m.tournament_category_id
FROM  (SELECT tc.tournament_id, tct.team_id, MIN(tct.tournament_category_id) AS tournament_category_id
       FROM   tournament_category_teams tct
       JOIN   tournament_categories tc ON tc.id = tct.tournament_category_id
       GROUP  BY tc.tournament_id, tct.team_id
       HAVING COUNT(*) = 1) m
WHERE  tt.tournament_id = m.tournament_id
  AND  tt.team_id       = m.team_id
  AND  tt.tournament_category_id IS NULL;

-- 3. Swap the unique constraint before inserting more rows per tournament.
ALTER TABLE tournament_team DROP CONSTRAINT uk_tournament_team_tournament_team;

ALTER TABLE tournament_team
    ADD CONSTRAINT uk_tournament_team_category_team UNIQUE (tournament_category_id, team_id);

-- 4. Copy the remaining category registrations into tournament_team.
INSERT INTO tournament_team (tournament_id, tournament_category_id, team_id, status)
SELECT tc.tournament_id, tct.tournament_category_id, tct.team_id, tct.registeration_status
FROM   tournament_category_teams tct
JOIN   tournament_categories tc ON tc.id = tct.tournament_category_id
WHERE  tc.tournament_id IS NOT NULL
ON CONFLICT (tournament_category_id, team_id) DO NOTHING;

-- 5. Every entry must now belong to a category. If a pre-existing
--    tournament_team row could not be matched to a category in step 2 this
--    fails, and the migration rolls back: fix or delete that row, then rerun.
ALTER TABLE tournament_team
    ALTER COLUMN tournament_category_id SET NOT NULL;

ALTER TABLE tournament_team
    ADD CONSTRAINT fk_tournament_team_tournament_category FOREIGN KEY (tournament_category_id)
        REFERENCES tournament_categories (id) ON DELETE CASCADE;

-- The old UNIQUE (tournament_id, team_id) index served lookups by tournament.
-- UNIQUE (tournament_category_id, team_id) serves lookups by category;
-- idx_tournament_team_team_id still serves lookups by team.
CREATE INDEX idx_tournament_team_tournament_id ON tournament_team (tournament_id);

-- 6. Retire the old join table.
DROP TABLE tournament_category_teams;
