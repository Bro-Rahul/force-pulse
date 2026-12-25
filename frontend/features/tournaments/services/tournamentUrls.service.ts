import { paramIn, withParams } from "@/common/services/searchParams.service";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import type { SportType, TournamentPhase } from "@/features/tournaments/types/TournamentApiTypes";

/** What the tournament pages keep in the URL, so every view can be linked to, reloaded and gone back to. */

type SearchParams = Record<string, string | string[] | undefined>;

const PHASES = ["live", "upcoming", "past"] as const;

/** What the tournament lists are filtered by. No statuses means all of them. */
export type TournamentFiltersType = { q: string; sport: SportType | undefined; statuses: TournamentPhase[] };

/** Reads `?q=mumbai&sport=cricket&status=live&status=upcoming`, ignoring anything unknown. */
export function readTournamentFilters(params: SearchParams): TournamentFiltersType {
  const chosen = [params.status ?? []].flat();
  return {
    q: [params.q ?? ""].flat()[0]?.trim().slice(0, 100) ?? "",
    sport: (Object.keys(SPORT_LABELS) as SportType[]).find((sport) => sport.toLowerCase() === params.sport),
    statuses: PHASES.filter((phase) => chosen.includes(phase)),
  };
}

export const tournamentListUrl = (path: string, { q, sport, statuses }: TournamentFiltersType) =>
  withParams(path, { q, sport: sport?.toLowerCase(), status: statuses });

export type AddTeamMethodType = "code" | "new";

/** Which way of adding a team is open on the Teams tab: `?add=code` or `?add=new`. */
export const readAddTeam = (params: SearchParams) => paramIn<AddTeamMethodType>(params.add, ["code", "new"]);

export const addTeamUrl = (slug: string, method: AddTeamMethodType) =>
  withParams(ROUTES.tournamentDetail(slug, "teams"), { add: method });
