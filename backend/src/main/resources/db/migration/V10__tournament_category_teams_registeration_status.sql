-- TournamentCategoryAndTeams.registerationStatus (TeamRegisterationStatus enum,
-- @Enumerated(EnumType.STRING)). Existing registrations get PENDING, matching
-- the entity's default.
ALTER TABLE tournament_category_teams
    ADD COLUMN registeration_status VARCHAR(255) NOT NULL DEFAULT 'PENDING';

ALTER TABLE tournament_category_teams
    ADD CONSTRAINT ck_tournament_category_teams_registeration_status
        CHECK (registeration_status IN ('PENDING', 'COMPLETED'));
