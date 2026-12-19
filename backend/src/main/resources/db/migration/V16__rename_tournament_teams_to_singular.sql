-- TournamentTeams now maps to @Table(name = "tournament_team"), singular like
-- tournament_team_member. Rename the table and its constraints/index to match,
-- and default status to PENDING (TournamentTeams.status = PENDING).

ALTER TABLE tournament_teams RENAME TO tournament_team;

ALTER TABLE tournament_team RENAME CONSTRAINT pk_tournament_teams                 TO pk_tournament_team;
ALTER TABLE tournament_team RENAME CONSTRAINT uk_tournament_teams_tournament_team TO uk_tournament_team_tournament_team;
ALTER TABLE tournament_team RENAME CONSTRAINT fk_tournament_teams_tournament      TO fk_tournament_team_tournament;
ALTER TABLE tournament_team RENAME CONSTRAINT fk_tournament_teams_team            TO fk_tournament_team_team;
ALTER TABLE tournament_team RENAME CONSTRAINT ck_tournament_teams_status          TO ck_tournament_team_status;

ALTER INDEX idx_tournament_teams_team_id RENAME TO idx_tournament_team_team_id;

UPDATE tournament_team SET status = 'PENDING' WHERE status IS NULL;

ALTER TABLE tournament_team
    ALTER COLUMN status SET DEFAULT 'PENDING',
    ALTER COLUMN status SET NOT NULL;
