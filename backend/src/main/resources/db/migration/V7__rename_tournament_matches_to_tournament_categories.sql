-- =====================================================================
-- V7__rename_tournament_matches_to_tournament_categories.sql
--
-- TournamentMatches was renamed to TournamentCategory: each row is one
-- sport setup a tournament offers (sport, division, age, gender, format),
-- not a match. Renames the table, its sequence, constraints and index.
-- Data is kept; the id column default still points at the renamed sequence.
-- =====================================================================

ALTER TABLE tournament_matches RENAME TO tournament_categories;

ALTER SEQUENCE tournament_matches_seq RENAME TO tournament_categories_seq;

ALTER TABLE tournament_categories RENAME CONSTRAINT pk_tournament_matches            TO pk_tournament_categories;
ALTER TABLE tournament_categories RENAME CONSTRAINT ck_tournament_matches_sport      TO ck_tournament_categories_sport;
ALTER TABLE tournament_categories RENAME CONSTRAINT ck_tournament_matches_format     TO ck_tournament_categories_format;
ALTER TABLE tournament_categories RENAME CONSTRAINT ck_tournament_matches_age        TO ck_tournament_categories_age;
ALTER TABLE tournament_categories RENAME CONSTRAINT ck_tournament_matches_gender     TO ck_tournament_categories_gender;
ALTER TABLE tournament_categories RENAME CONSTRAINT ck_tournament_matches_counts     TO ck_tournament_categories_counts;
ALTER TABLE tournament_categories RENAME CONSTRAINT fk_tournament_matches_tournament TO fk_tournament_categories_tournament;

ALTER INDEX idx_tournament_matches_tournament_id RENAME TO idx_tournament_categories_tournament_id;
