type TournamentTab = "matches" | "teams" | "points" | "leaderboard" | "sponsors" | "details" | "permissions";

type TournamentTeamTab = "squad" | "invites" | "fixtures" | "settings";

type WatchTab = "timeline" | "stats" | "lineups";

type TeamTab = "members" | "invites" | "tournaments" | "settings";

export const ROUTES = {
  home: "/",
  login: "/login",
  onboarding: {
    personalInfo: "/onboarding/personal-info",
    locationContact: "/onboarding/location-contact",
    sportsRoles: "/onboarding/sports-roles",
  },
  profile: {
    root: "/profile",
    personalDetail: "/profile/personal-detail",
    sportsRoles: "/profile/sports-roles",
  },
  teams: {
    root: "/teams",
    /** A team's page; each tab is its own. */
    detail: (teamSlug: string, tab: TeamTab = "members") => `/teams/${teamSlug}/${tab}`,
    /** One player's own invite. */
    join: (inviteToken: string) => `/teams/join/${inviteToken}`,
    /** Works for anyone who has the team's code. */
    joinWithCode: (teamCode: string) => `/teams/join?code=${encodeURIComponent(teamCode)}`,
  },
  tournaments: "/tournaments",
  /** The ones the user manages. */
  myTournaments: "/tournaments/mine",
  /** A tournament's page; each tab is its own. */
  tournamentDetail: (tournamentSlug: string, tab: TournamentTab = "matches") => `/tournaments/${tournamentSlug}/${tab}`,
  /** The tournament teams the user plays for or runs. */
  tournamentTeams: "/tournament-teams",
  /** One team in a tournament; each tab is its own page. */
  tournamentTeam: (tournamentSlug: string, entryId: number, tab: TournamentTeamTab = "squad") =>
    `/tournament-teams/${tournamentSlug}/${entryId}/${tab}`,
  /** Works for anyone who has a tournament team's entry code. */
  joinTournamentTeam: (entryCode: string) => `/tournaments/join?code=${encodeURIComponent(entryCode)}`,
  /** Where a scorer records what happens in a match. */
  matchScorer: (tournamentSlug: string, matchId: number) => `/match-scorer/${tournamentSlug}/${matchId}`,
  /** The same with one event in the form, to correct it. */
  editMatchEvent: (tournamentSlug: string, matchId: number, sequenceNumber: number) =>
    `/match-scorer/${tournamentSlug}/${matchId}?edit=${sequenceNumber}#event-form`,
  /** The live scoreboard of a match, for everyone; each tab is its own page. */
  watchMatch: (tournamentSlug: string, matchId: number | string, tab: WatchTab = "timeline") =>
    `/watch/${tournamentSlug}/${matchId}/${tab}`,
  /** Where an organiser edits it. */
  manageTournament: (tournamentSlug: string) => `/tournaments/${tournamentSlug}/details/edit`,
  auctions: {
    root: "/auctions",
    detail: (auctionId: number) => `/auctions/${auctionId}`,
    control: (auctionId: number) => `/auctions/${auctionId}/control`,
    host: (auctionId: number) => `/auctions/${auctionId}/host`,
    overlay: (overlayToken: string) => `/overlay/${overlayToken}`,
    results: (auctionId: number) => `/api/auctions/${auctionId}/results`,
    playerTemplate: (auctionId: number) => `/api/auctions/${auctionId}/player-template`,
  },
  organise: "/organise",
  adminSportsRoles: "/admin/sports-roles",
  hash: "#"
} as const;
