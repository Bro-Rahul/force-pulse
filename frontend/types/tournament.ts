export type SportSlug = "cricket" | "football" | "badminton" | "kabaddi" | "volleyball";

export type TournamentStatus = "registration-open" | "live" | "upcoming" | "completed";

/** A tournament or auction shown as a card in listings. */
export type FeaturedTournament = {
  id: string;
  sport: SportSlug;
  status: TournamentStatus;
  name: string;
  /** ISO date, e.g. "2026-12-20". */
  startDate: string;
  /** e.g. "6 Teams", "32 Players". */
  participants: string;
  city: string;
  description: string;
  /** Short highlight in the card footer, e.g. "18L VC Purse". */
  highlight: string;
  ctaLabel: string;
};
