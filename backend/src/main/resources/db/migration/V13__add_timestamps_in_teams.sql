-- Teams.createdAt (@CreationTimestamp) and Teams.updatedAt (@UpdateTimestamp).
-- Same type as users.created_at / updated_at. Nullable: existing teams have
-- no known creation time, so they stay NULL; Hibernate fills both on new rows.
ALTER TABLE teams
    ADD COLUMN created_at TIMESTAMP(6),
    ADD COLUMN updated_at TIMESTAMP(6);
