import { roleLabel } from "@/lib/teams";
import type { TournamentEntryType } from "@/types/teams/TeamApiTypes";

type EntryPlayersProps = {
  players: TournamentEntryType["players"];
  /** For organisers: points out players whose age and gender couldn't be checked. */
  showUnchecked?: boolean;
};

/** A tournament line-up: each player with the role they take. */
export function EntryPlayers({ players, showUnchecked }: EntryPlayersProps) {
  return (
    <ul className="flex flex-wrap gap-gutter-sm">
      {players.map((player) => (
        <li
          key={player.id ?? `added-${player.invitedPlayerId}`}
          className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface"
        >
          {player.username}
          {player.roleName && <span className="text-on-surface-variant"> · {roleLabel(player.roleName)}</span>}
          {showUnchecked && player.id === null && <span className="text-on-surface-variant"> · No account</span>}
        </li>
      ))}
    </ul>
  );
}
