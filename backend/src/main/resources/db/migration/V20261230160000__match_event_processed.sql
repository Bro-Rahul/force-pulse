-- Whether the event has been handled by the processing that runs after the match.
ALTER TABLE match_events ADD COLUMN is_processed BOOLEAN NOT NULL DEFAULT FALSE;
