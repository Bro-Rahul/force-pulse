-- What the organiser calls a single match, such as "Opening match". Most matches have none.
ALTER TABLE matches ADD COLUMN name VARCHAR(100);
