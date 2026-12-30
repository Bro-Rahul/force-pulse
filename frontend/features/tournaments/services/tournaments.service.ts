import { FORMAT_LABELS, PERMISSION_KEYS, PERMISSIONS } from "@/features/tournaments/constants/tournaments";
import { SPORT_LABELS } from "@/common/constants/sports";
import type { TournamentFiltersType } from "@/features/tournaments/services/tournamentUrls.service";
import type {
  PublicTournamentType,
  SportDetailType,
  TournamentPermissionType,
  TournamentPhase,
  TournamentSummaryType,
} from "@/features/tournaments/types/TournamentApiTypes";

/** "Cricket · Knockout · T20 · 20 overs". */
export function sportSummary({ sport, format, additionalDetails }: SportDetailType): string {
  const match = additionalDetails?.sport;
  const matchDetails = !match
    ? []
    : "overs" in match
      ? [match.cricketFormate, `${match.overs} overs`]
      : [match.teamVariation, `${match.matchDuration} minutes`];
  return [SPORT_LABELS[sport], FORMAT_LABELS[format], ...matchDetails].join(" · ");
}

/** "7v7 · 60 minutes", or null for sports without these details. */
export function matchFormat({ additionalDetails }: SportDetailType): string | null {
  const match = additionalDetails?.sport;
  return match && "matchDuration" in match ? `${match.teamVariation} · ${match.matchDuration} minutes` : null;
}

/** "9820451120" as "+91 98204 51120". */
export const formatPhone = (digits: string) => `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;

/** ["Organiser"] for those with full control, otherwise what they help with: ["Editor", "Scorer"]. */
export const officialRoles = (roles: TournamentPermissionType[]) =>
  roles.includes("TOURNAMENT_ADMIN")
    ? ["Organiser"]
    : PERMISSION_KEYS.filter((key) => roles.includes(key)).map((key) => PERMISSIONS[key].label);

// The backend sends local date-times without a zone, so only the date part is read, as UTC on both sides.
const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${value.slice(0, 10)}T00:00:00Z`),
  );

/** "15 Jan 2027 – 18 Jan 2027", or one date when it starts and ends on the same day. */
export function tournamentDates(start: string | null, end: string | null): string {
  if (!start) return "Dates to be confirmed";
  if (!end || start.slice(0, 10) === end.slice(0, 10)) return formatDate(start);
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/**
 * Drafts are upcoming, whatever their dates. A live tournament whose last day has passed is past, even if nobody
 * marked it as finished, because the backend stops changes to it then. `today` is "yyyy-mm-dd".
 */
export function tournamentPhase(
  { tournamentStatus, endDate }: Pick<TournamentSummaryType, "tournamentStatus" | "endDate">,
  today: string,
): TournamentPhase {
  if (tournamentStatus === "DRAFT") return "upcoming";
  if (tournamentStatus === "LIVE" && (!endDate || endDate.slice(0, 10) >= today)) return "live";
  return "past";
}

/** Whether its rules, teams, matches and scores are frozen: the same rule as the backend's `isFinished`. */
export const isTournamentFinished = ({
  tournamentStatus,
  endDate,
}: Pick<TournamentSummaryType, "tournamentStatus" | "endDate">) =>
  tournamentStatus === "COMPLETED" || (!!endDate && endDate.slice(0, 10) < todayInIndia());

/** Today's date in India as "yyyy-mm-dd", the format date inputs use. */
export const todayInIndia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

const PHASE_ORDER: Record<TournamentPhase, number> = { live: 0, upcoming: 1, past: 2 };

/** Those that match the filters: live first, then the soonest, then the latest to finish. */
export function filterTournaments(tournaments: PublicTournamentType[], { q, sport, statuses }: TournamentFiltersType) {
  const text = q.toLowerCase();
  return tournaments
    .filter(
      (tournament) =>
        (!sport || tournament.sport === sport) &&
        (statuses.length === 0 || statuses.includes(tournament.phase)) &&
        [tournament.name, tournament.city, tournament.venue].some((value) => value?.toLowerCase().includes(text)),
    )
    .sort(
      (a, b) =>
        PHASE_ORDER[a.phase] - PHASE_ORDER[b.phase] ||
        (a.startDate ?? "9999").localeCompare(b.startDate ?? "9999") * (a.phase === "past" ? -1 : 1),
    );
}
