-- =====================================================================
-- V2__seed_sports_roles_and_users.sql
-- Predefined sports-role hierarchy + dummy users for development.
--
-- Conventions (match AdminSportsRolesCommandService):
--   * names are stored lowercase
--   * names are unique across the whole table, because the admin API
--     resolves a parent with findByNameIgnoreCase(name)
--
-- Hierarchy is built level by level: each level looks up its parent by
-- name, so no ids are hard-coded. ON CONFLICT DO NOTHING keeps the script
-- safe if some of these rows were already created through the admin API.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Level 0: sports (match AvailableSports enum)
-- ---------------------------------------------------------------------
INSERT INTO sports_roles (name, parent_role_id) VALUES
    ('cricket',    NULL),
    ('football',   NULL),
    ('badminton',  NULL),
    ('pickleball', NULL)
ON CONFLICT DO NOTHING;


-- ---------------------------------------------------------------------
-- Level 1: main roles per sport
-- ---------------------------------------------------------------------
INSERT INTO sports_roles (name, parent_role_id)
SELECT v.name, p.id
FROM (VALUES
    -- cricket
    ('batter',                  'cricket'),
    ('bowler',                  'cricket'),
    ('wicket keeper',           'cricket'),
    ('all rounder',             'cricket'),
    -- football
    ('goalkeeper',              'football'),
    ('defender',                'football'),
    ('midfielder',              'football'),
    ('forward',                 'football'),
    -- badminton
    ('badminton singles',       'badminton'),
    ('badminton doubles',       'badminton'),
    ('badminton mixed doubles', 'badminton'),
    -- pickleball
    ('pickleball singles',       'pickleball'),
    ('pickleball doubles',       'pickleball'),
    ('pickleball mixed doubles', 'pickleball')
) AS v(name, parent)
JOIN sports_roles p ON p.name = v.parent AND p.parent_role_id IS NULL
ON CONFLICT DO NOTHING;


-- ---------------------------------------------------------------------
-- Level 2: specialisations
-- ---------------------------------------------------------------------
INSERT INTO sports_roles (name, parent_role_id)
SELECT v.name, p.id
FROM (VALUES
    -- cricket > batter
    ('right handed batter',      'batter',      'cricket'),
    ('left handed batter',       'batter',      'cricket'),
    -- cricket > bowler
    ('spinner',                  'bowler',      'cricket'),
    ('fast bowler',              'bowler',      'cricket'),
    ('medium pacer',             'bowler',      'cricket'),
    -- cricket > all rounder
    ('batting all rounder',      'all rounder', 'cricket'),
    ('bowling all rounder',      'all rounder', 'cricket'),
    -- football > defender
    ('centre back',              'defender',    'football'),
    ('full back',                'defender',    'football'),
    ('wing back',                'defender',    'football'),
    -- football > midfielder
    ('defensive midfielder',     'midfielder',  'football'),
    ('central midfielder',       'midfielder',  'football'),
    ('attacking midfielder',     'midfielder',  'football'),
    -- football > forward
    ('winger',                   'forward',     'football'),
    ('striker',                  'forward',     'football')
) AS v(name, parent, sport)
JOIN sports_roles s ON s.name = v.sport  AND s.parent_role_id IS NULL
JOIN sports_roles p ON p.name = v.parent AND p.parent_role_id = s.id
ON CONFLICT DO NOTHING;


-- ---------------------------------------------------------------------
-- Level 3: spinner / fast bowler types
-- ---------------------------------------------------------------------
INSERT INTO sports_roles (name, parent_role_id)
SELECT v.name, p.id
FROM (VALUES
    ('off spinner',              'spinner'),
    ('leg spinner',              'spinner'),
    ('left arm orthodox spinner','spinner'),
    ('right arm fast bowler',    'fast bowler'),
    ('left arm fast bowler',     'fast bowler')
) AS v(name, parent)
JOIN sports_roles p ON p.name = v.parent
ON CONFLICT DO NOTHING;