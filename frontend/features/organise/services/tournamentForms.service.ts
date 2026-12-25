import { OTHER_FACILITY, TOURNAMENT_FACILITIES } from "@/features/organise/constants/organise";
import type {
  CreateTournamentRequestType,
  SportDetailType,
  TournamentDetailsType,
} from "@/features/tournaments/types/TournamentApiTypes";
import type {
  CreateTournamentValidatorType,
  EditTournamentValidatorType,
  SportDetailValidatorType,
} from "@/features/organise/validators/tournamentValidators";

/** Turns the tournament forms' values into requests, and saved data into form values. */

export const tournamentFormValues = (details?: TournamentDetailsType): EditTournamentValidatorType => ({
  bannerImage: null,
  logoImage: null,
  name: details?.name ?? "",
  city: details?.city ?? "",
  venue: details?.venue ?? "",
  startDate: details?.startDate?.slice(0, 10) ?? "",
  endDate: details?.endDate?.slice(0, 10) ?? "",
  description: details?.description ?? "",
  gameRules: details?.gameRules ?? "",
  termsAndConditions: details?.termsAndConditions ?? "",
});

export function sportFormValues(detail?: SportDetailType): Partial<SportDetailValidatorType> {
  const match = detail?.additionalDetails?.sport;
  const cricket = match && "overs" in match ? match : undefined;
  const football = match && "matchDuration" in match ? match : undefined;
  return {
    sport: detail?.sport,
    format: detail?.format,
    totalTeams: detail ? String(detail.totalTeams) : "",
    cricketFormate: cricket?.cricketFormate ?? "",
    overs: cricket?.overs ?? "",
    teamVariation: football?.teamVariation ?? "",
    matchDuration: football?.matchDuration ?? "",
    extraDetails: detail?.additionalDetails?.additionalDetails ?? [],
  };
}

/** The slug the backend makes from a name, near enough to preview it: "Summer Cup '27" → "summer-cup-27". */
export const slugPreview = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function matchDetails(values: SportDetailValidatorType) {
  if (values.sport === "CRICKET") {
    return { cricketFormate: values.cricketFormate, overs: String(Number(values.overs)) };
  }
  if (values.sport === "FOOTBALL") {
    return { teamVariation: values.teamVariation, matchDuration: String(Number(values.matchDuration)) };
  }
  return null;
}

function additionalDetails(values: SportDetailValidatorType): SportDetailType["additionalDetails"] {
  const sport = matchDetails(values);
  const extras = values.extraDetails.filter(({ key }) => key);
  if (extras.length > 0) return { sport, additionalDetails: extras };
  return sport && { sport };
}

export const toSportDetailRequest = (values: SportDetailValidatorType): SportDetailType => ({
  sport: values.sport,
  format: values.format,
  totalTeams: Number(values.totalTeams),
  additionalDetails: additionalDetails(values),
});

const detailsOf = (values: EditTournamentValidatorType) => ({
  name: values.name,
  description: values.description,
  startDate: values.startDate,
  endDate: values.endDate,
  city: values.city,
  venue: values.venue,
  gameRules: values.gameRules,
  termsAndConditions: values.termsAndConditions,
});

export const toCreateTournamentRequest = (values: CreateTournamentValidatorType): CreateTournamentRequestType => ({
  ...detailsOf(values),
  slug: values.slug || undefined,
  sportDetail: toSportDetailRequest(values),
  facilities: [
    ...TOURNAMENT_FACILITIES.filter(({ name }) => values.facilities.includes(name)).map(({ name }) => ({ name })),
    ...(values.facilityNotes ? [{ name: OTHER_FACILITY, description: values.facilityNotes }] : []),
  ],
});

/** The backend wants local date-times here, but plain dates when creating. */
export const toTournamentDetailsRequest = (values: EditTournamentValidatorType): TournamentDetailsType => ({
  ...detailsOf(values),
  startDate: `${values.startDate}T00:00:00`,
  endDate: `${values.endDate}T00:00:00`,
});
