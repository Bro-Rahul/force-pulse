/** Services an organiser can request from Force; the name is stored as is (backend `FacilitiesDemandsRequest`). */
export const TOURNAMENT_FACILITIES = [
  "Auctions",
  "Officials (umpires & scorers)",
  "Live streaming",
  "Trophies & medals",
] as const;

/** Spring's default multipart limit is 1 MB per file. */
export const MAX_BANNER_BYTES = 1024 * 1024;
export const BANNER_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Display names for the backend's enums (`AvailableSports`, `SportFormates`, `GenderFormat`, `AgeFormat`). */
export const SPORT_LABELS = {
  CRICKET: "Cricket",
  FOOTBALL: "Football",
  BADMINTON: "Badminton",
  PICKLEBALL: "Pickleball",
} as const;

export const FORMAT_LABELS = {
  LEAGUE: "League",
  KNOCKOUT: "Knockout",
  LEAGUE_PLUS_KNOCKOUT: "League + knockout",
} as const;

export const GENDER_LABELS = { MEN: "Men", WOMEN: "Women", MIXED: "Mixed" } as const;

export const AGE_LABELS = {
  OPEN_FOR_ALL: "Open to all ages",
  UNDER_18: "Under 18",
  UNDER_19: "Under 19",
  EIGHTEEN_PLUS: "18 and over",
} as const;

export const CRICKET_FORMATS = ["T10", "T20", "One-day", "Box cricket", "Other"] as const;
export const FOOTBALL_VARIATIONS = ["5v5", "7v7", "9v9", "11v11"] as const;

/** For a tournament with more than one game; each category still has its own sport. */
export const MULTIPLE_GAMES = "MULTIPLE";

/** Used when the organiser doesn't upload a banner (1280 × 720). */
export const GAME_BANNERS: Record<string, string> = {
  CRICKET: "/images/banners/cricket.jpg",
  FOOTBALL: "/images/banners/football.jpg",
  BADMINTON: "/images/banners/badminton.jpg",
  PICKLEBALL: "/images/banners/pickleball.jpg",
  [MULTIPLE_GAMES]: "/images/banners/trophy.jpg",
};

/** Turns a label map into options for `SelectField`. */
export const labelOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

/** What each backend `TournamentPermission` is called and allows. */
export const PERMISSIONS = {
  TOURNAMENT_ADMIN: { label: "Admin", description: "Full control: publish, delete and manage access" },
  EDIT: { label: "Editor", description: "Edit details and categories, and see the teams" },
  SCORER: { label: "Scorer", description: "Open the tournament, without editing it" },
} as const;
