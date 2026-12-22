import { AGE_LABELS, FORMAT_LABELS, GENDER_LABELS, SPORT_LABELS } from "@/constants/tournaments";
import { BASE_URL } from "@/repository/baseUrl";
import type { TournamentCategoryType, TournamentPhase, TournamentSummaryType } from "@/types/tournaments/TournamentApiTypes";

/** Uploads are served by the backend under /media ("tournament/uuid.png" → "<api>/media/tournament/uuid.png"). */
export const uploadSrc = (path: string | null) => (path ? `${BASE_URL}/media/${path}` : undefined);

/** "Football · 7-a-side · Men · Under 19 · Knockout". */
export const categorySummary = (category: TournamentCategoryType) =>
  [
    SPORT_LABELS[category.selectedSports],
    category.divisionName,
    GENDER_LABELS[category.genderFormat],
    AGE_LABELS[category.ageFormat],
    FORMAT_LABELS[category.format],
  ]
    .filter(Boolean)
    .join(" · ");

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

/** Both the first and last day count as live. `today` is "yyyy-mm-dd". Without a start date it's still upcoming. */
export function tournamentPhase(
  { startDate, endDate }: Pick<TournamentSummaryType, "startDate" | "endDate">,
  today: string,
): TournamentPhase {
  const start = startDate?.slice(0, 10);
  if (!start || start > today) return "upcoming";
  return (endDate?.slice(0, 10) ?? start) < today ? "past" : "live";
}

/** Today's date in India as "yyyy-mm-dd", the format date inputs use. */
export const todayInIndia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
