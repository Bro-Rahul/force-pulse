-- Tournaments.acceptRegistrations: Boolean, @Column(nullable = false), defaults to false.
-- Existing tournaments get FALSE; the default stays so inserts that omit it still work.
ALTER TABLE tournaments
    ADD COLUMN accept_registrations BOOLEAN NOT NULL DEFAULT FALSE;
