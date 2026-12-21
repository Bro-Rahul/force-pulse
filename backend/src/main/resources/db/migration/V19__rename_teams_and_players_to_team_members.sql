-- TeamsAndPlayers entity renamed to TeamMembers, now mapped to
-- @Table(name = "team_members"). Rename the table and its constraints/index
-- to match. Data, FKs and the identity column are preserved by RENAME.

ALTER TABLE teams_and_players RENAME TO team_members;

ALTER TABLE team_members RENAME CONSTRAINT pk_teams_and_players             TO pk_team_members;
ALTER TABLE team_members RENAME CONSTRAINT uk_teams_and_players_team_player TO uk_team_members_team_player;
ALTER TABLE team_members RENAME CONSTRAINT fk_teams_and_players_team        TO fk_team_members_team;
ALTER TABLE team_members RENAME CONSTRAINT fk_teams_and_players_player      TO fk_team_members_player;

ALTER INDEX idx_teams_and_players_player_id RENAME TO idx_team_members_player_id;

-- The identity column's backing sequence is renamed too, for consistency.
ALTER SEQUENCE IF EXISTS teams_and_players_id_seq RENAME TO team_members_id_seq;
