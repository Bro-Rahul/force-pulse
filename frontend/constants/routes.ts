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
    detail: (teamSlug: string) => `/teams/${teamSlug}`,
    join: (inviteToken: string) => `/teams/join/${inviteToken}`,
  },
  tournaments: "/tournaments",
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
  organiseDetail: (tournamentId: number) => `/organise/${tournamentId}`,
  hash: "#"
} as const;
