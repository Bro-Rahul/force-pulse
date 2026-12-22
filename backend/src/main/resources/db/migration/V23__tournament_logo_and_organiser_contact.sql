-- Tournament logo, and who teams should contact. The organiser's account can differ from the contact person.
ALTER TABLE tournaments ADD COLUMN logo VARCHAR(255);
ALTER TABLE tournaments ADD COLUMN organiser_name VARCHAR(100);
-- Ten digits, without the country code.
ALTER TABLE tournaments ADD COLUMN organiser_phone VARCHAR(10);
