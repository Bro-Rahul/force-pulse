-- Teams.address and Teams.teamBio are now optional.
ALTER TABLE teams
    ALTER COLUMN address  DROP NOT NULL,
    ALTER COLUMN team_bio DROP NOT NULL;
