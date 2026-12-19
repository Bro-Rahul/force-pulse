-- Teams.name is now @Column(unique = true): no two teams share a name.
-- Fails if duplicate names already exist; resolve those before running.
ALTER TABLE teams
    ADD CONSTRAINT uk_teams_name UNIQUE (name);
