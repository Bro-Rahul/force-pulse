import type { ApiError } from "@/common/repository/apiErrors";
import type { ActionFailure } from "@/common/types/ActionTypes";
import type { LineUpPlayerRequestType, TeamDetailType, TournamentEntryType } from "@/features/teams/types/TeamApiTypes";
import type { MatchType } from "@/features/tournaments/types/MatchApiTypes";
import type { LineUpPlayerValidatorType, TournamentTeamValidatorType } from "@/features/tournaments/validators/tournamentTeamValidators";
import { matchPhase, matchTime, TO_BE_DECIDED } from "./matches.service";

/** The backend has one code for every broken rule, so a taken name is told apart by its message. */
export const teamNameTaken = ({ code, message }: ApiError): ActionFailure | undefined =>
  message.includes("already has a team called") ? { ok: false, code, message, errors: { name: message } } : undefined;

export const tournamentTeamFormValues = (entry?: TournamentEntryType): TournamentTeamValidatorType => ({
  teamBanner: null,
  name: entry?.teamName ?? "",
  address: entry?.address ?? "",
  teamBio: entry?.teamBio ?? "",
});

/** The saved line-up as a request, so one player can be added, changed or left out. */
export const toLineUp = (players: TournamentEntryType["players"]) =>
  players.map(({ memberId, roleId }) => ({ memberId, roleId }));

export const toNewPlayer = ({ name, phoneNumber, roleId }: LineUpPlayerValidatorType): LineUpPlayerRequestType => ({
  name,
  phoneNumber: phoneNumber.replace(/[\s-]/g, ""),
  roleId: Number(roleId) || null,
});

/** The club's players who aren't in this line-up yet, each with the request that adds them. */
export function clubPlayersToAdd(club: TeamDetailType, { players }: TournamentEntryType) {
  const members = club.teamPlayers
    .filter(({ id }) => !players.some((player) => player.id === id))
    .map(({ id, username, roleId, roleName }) => ({
      name: username,
      roleName,
      request: { playerId: id, roleId } satisfies LineUpPlayerRequestType,
    }));
  const invited = club.invitedPlayers
    .filter(({ id }) => !players.some((player) => player.invitedPlayerId === id))
    .map(({ id, name, roleId, roleName }) => ({
      name,
      roleName,
      request: { invitedPlayerId: id, roleId } satisfies LineUpPlayerRequestType,
    }));
  return [...members, ...invited];
}

/** A match from one team's side: who they play, and "Won", "Lost" or when it's on. */
export function matchForTeam(match: MatchType, entryId: number) {
  const opponent = (match.teamA?.id === entryId ? match.teamB : match.teamA)?.name ?? TO_BE_DECIDED;
  const phase = matchPhase(match);
  if (phase === "live") return { opponent, label: "Live", tone: "badge-success" };
  if (phase === "upcoming") return { opponent, label: `Upcoming · ${matchTime(match.startTime)}`, tone: "badge-gold" };
  if (match.status === "CANCELLED") return { opponent, label: "Cancelled", tone: "badge-sport" };
  if (match.winnerId === null) return { opponent, label: "Draw", tone: "badge-sport" };
  return match.winnerId === entryId
    ? { opponent, label: "Won", tone: "badge-success" }
    : { opponent, label: "Lost", tone: "badge-error" };
}
