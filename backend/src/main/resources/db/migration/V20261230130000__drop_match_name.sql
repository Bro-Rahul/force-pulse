-- A match goes by its round's name, so it doesn't need one of its own.
ALTER TABLE matches DROP COLUMN name;
