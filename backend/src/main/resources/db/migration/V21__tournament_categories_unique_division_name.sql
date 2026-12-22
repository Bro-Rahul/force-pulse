-- TournamentCategory: division names are unique within a tournament.
-- Different tournaments can still use the same division name.
-- Fails if duplicates already exist; resolve those before running.
ALTER TABLE tournament_categories
    ADD CONSTRAINT uk_tournament_categories_tournament_division UNIQUE (tournament_id, division_name);
