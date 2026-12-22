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
  },
  hash: "#"
} as const;
