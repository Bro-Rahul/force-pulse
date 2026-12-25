/** Services an organiser can request from Force; the name is stored as is (backend `TournamentMetaDetail.Facility`). */
export const TOURNAMENT_FACILITIES = [
  { name: "Officials (umpires, referee, scorer)", description: "Verified match officials and panel" },
  { name: "Player registrations", description: "Online player sign-up and verification" },
  { name: "Live player auction", description: "Franchise purses and big-screen bidding" },
  { name: "Live stats and fixtures", description: "Automated brackets and live scoreboards" },
] as const;

/** The organiser's own requests are stored as one more facility, with their text as its description. */
export const OTHER_FACILITY = "Additional requests";

export const MAX_EXTRA_DETAILS = 20;

export const CRICKET_FORMATS = ["T10", "T20", "One-day", "Box cricket", "Other"] as const;

export const FOOTBALL_VARIATIONS = ["5v5", "7v7", "9v9", "11v11"] as const;
