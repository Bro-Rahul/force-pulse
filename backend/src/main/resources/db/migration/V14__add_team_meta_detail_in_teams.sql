-- Teams.teamMetaDetail: TeamMetaDetail (cricketDetail, footBallDetail) stored as
-- @JdbcTypeCode(SqlTypes.JSON), @Column(columnDefinition = "jsonb").
-- Nullable; existing teams get NULL.
ALTER TABLE teams
    ADD COLUMN team_meta_detail JSONB;
