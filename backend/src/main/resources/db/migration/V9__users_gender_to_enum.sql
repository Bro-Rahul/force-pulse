-- Users.gender changed from String to UserGender enum (@Enumerated(EnumType.STRING)).
-- Column stays VARCHAR(255); restrict values to the enum names, matching the
-- CHECK-constraint convention used for other enum columns.

-- Normalize existing free-text values so the constraint can be applied.
UPDATE users
SET gender = CASE
    WHEN UPPER(TRIM(gender)) IN ('MALE', 'M')   THEN 'MALE'
    WHEN UPPER(TRIM(gender)) IN ('FEMALE', 'F') THEN 'FEMALE'
    WHEN UPPER(TRIM(gender)) = 'OTHER'          THEN 'OTHER'
    ELSE NULL
END
WHERE gender IS NOT NULL;

ALTER TABLE users
    ADD CONSTRAINT ck_users_gender CHECK (gender IN ('MALE', 'FEMALE', 'OTHER'));
