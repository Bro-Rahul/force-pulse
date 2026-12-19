-- Tournaments.tournamentsData: @JdbcTypeCode(SqlTypes.JSON), @Column(columnDefinition = "jsonb").
-- Nullable; existing tournaments get NULL.
ALTER TABLE tournaments
    ADD COLUMN tournaments_data JSONB;
