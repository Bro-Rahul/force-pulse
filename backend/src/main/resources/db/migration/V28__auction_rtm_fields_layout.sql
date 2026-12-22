-- Right to Match: a player's previous team can buy them for the winning bid, up to rtm_cards times.
ALTER TABLE auctions ADD COLUMN rtm_cards INTEGER NOT NULL DEFAULT 0 CHECK (rtm_cards >= 0);
ALTER TABLE auction_players ADD COLUMN previous_team_id BIGINT REFERENCES auction_teams (id) ON DELETE SET NULL;
ALTER TABLE auction_players ADD COLUMN sold_by_rtm BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE auctions ADD COLUMN rtm_stage VARCHAR(20) CHECK (rtm_stage IN ('OFFER', 'FINAL_BID', 'MATCH'));
CREATE INDEX idx_auction_players_previous_team_id ON auction_players (previous_team_id);

-- The price the auctioneer is asking for, when it's more than the next bid has to be.
ALTER TABLE auctions ADD COLUMN asking_bid BIGINT;

-- Extra player details, chosen for each auction: [{key, label, onHost, onLive}], and each player's {key: value}.
ALTER TABLE auctions ADD COLUMN player_fields JSONB NOT NULL DEFAULT '[]';
ALTER TABLE auction_players ADD COLUMN details JSONB NOT NULL DEFAULT '{}';

-- Same starting fields as PlayerField.usual() gives a new auction.
UPDATE auctions a
SET player_fields = (
    SELECT jsonb_agg(jsonb_build_object('key', 'f' || n, 'label', split_part(field, '*', 1),
                                        'onHost', TRUE, 'onLive', field LIKE '%*') ORDER BY n)
    FROM unnest(CASE a.sport
        WHEN 'CRICKET' THEN ARRAY['Age*', 'Batting style', 'Bowling style', 'Jersey no.', 'Matches*', 'Won', 'Lost', 'Runs*', 'Batting average', 'Strike rate*', 'Wickets*', 'Economy']
        WHEN 'FOOTBALL' THEN ARRAY['Age*', 'Jersey no.', 'Matches*', 'Won', 'Lost', 'Goals*', 'Assists*', 'Clean sheets']
        WHEN 'BADMINTON' THEN ARRAY['Age*', 'Matches*', 'Won*', 'Lost*', 'Win %', 'Ranking*', 'Playing hand']
        ELSE ARRAY['Age*', 'Matches*', 'Won*', 'Lost*', 'Win %', 'Rating*', 'Playing hand']
    END) WITH ORDINALITY AS fields (field, n)
);

-- How the control screen, host screen and live layout look.
ALTER TABLE auctions ADD COLUMN layout JSONB NOT NULL DEFAULT '{
  "background": "#00341d", "accent": "#fdbf4a",
  "control": {"queueOnRight": false, "showPurses": true},
  "host": {"design": "TEAM_WALL", "photo": true, "details": true, "recentBids": true},
  "live": {"design": "LOWER_THIRD", "photo": true, "details": true, "stamp": true, "purseTicker": false, "greenScreen": false}
}';
