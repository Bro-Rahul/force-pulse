/** Display names for the backend's `SportFormates`. */
export const FORMAT_LABELS = {
  LEAGUE: "League",
  KNOCKOUT: "Knockout",
  LEAGUE_PLUS_KNOCKOUT: "League + knockout",
} as const;

/** What each backend `TournamentPermission` is called and allows. */
export const PERMISSIONS = {
  TOURNAMENT_ADMIN: { label: "Admin", description: "Full control: change its status, delete it and manage access" },
  EDIT: { label: "Editor", description: "Edit details, and see the teams" },
  SCORER: { label: "Scorer", description: "Score matches, without editing the tournament" },
} as const;

export const PERMISSION_KEYS = Object.keys(PERMISSIONS) as (keyof typeof PERMISSIONS)[];
