-- A player added by name and number is in the squad straight away, so they can be in a line-up
-- without an account. If they open their link later, the row moves to their account.
ALTER TABLE tournament_team_member ALTER COLUMN player_id DROP NOT NULL;
ALTER TABLE tournament_team_member ADD COLUMN invited_player_id BIGINT;
ALTER TABLE tournament_team_member ADD CONSTRAINT fk_tournament_team_member_invited_player
    FOREIGN KEY (invited_player_id) REFERENCES team_invited_players (id) ON DELETE CASCADE;
ALTER TABLE tournament_team_member ADD CONSTRAINT uk_tournament_team_member_team_invited
    UNIQUE (tournament_team_id, invited_player_id);
ALTER TABLE tournament_team_member ADD CONSTRAINT ck_tournament_team_member_one_player
    CHECK (num_nonnulls(player_id, invited_player_id) = 1);
CREATE INDEX idx_tournament_team_member_invited_player_id ON tournament_team_member (invited_player_id);
