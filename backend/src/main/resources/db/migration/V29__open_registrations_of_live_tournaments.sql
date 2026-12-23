-- Registering now needs tournaments.accept_registrations. Until now it was ignored and stayed FALSE, so
-- published tournaments, which were taking teams, are switched on. Organisers can close them on the website.
UPDATE tournaments SET accept_registrations = TRUE WHERE tournament_status = 'LIVE';
