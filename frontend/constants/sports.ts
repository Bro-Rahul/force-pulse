import type { SportSlug, TournamentStatus } from "@/types/tournament";
import { ICONS } from "./icons";

/** Display names for each sport. */
export const SPORT_LABELS: Record<SportSlug, string> = {
  cricket: "Cricket",
  football: "Football",
  badminton: "Badminton",
  kabaddi: "Kabaddi",
  volleyball: "Volleyball",
};

/** Material Symbols icon for each sport. */
export const SPORT_ICONS: Record<SportSlug, string> = {
  cricket: ICONS.cricket,
  football: ICONS.football,
  badminton: ICONS.badminton,
  kabaddi: ICONS.kabaddi,
  volleyball: ICONS.volleyball,
};

/** Every sport slug, in display order. */
export const SPORTS = Object.keys(SPORT_LABELS) as SportSlug[];

/** Text for each tournament status badge. Colors stay in the component. */
export const TOURNAMENT_STATUS_LABELS: Record<TournamentStatus, string> = {
  "registration-open": "Registration open",
  live: "Live brackets",
  upcoming: "Upcoming",
  completed: "Completed",
};
