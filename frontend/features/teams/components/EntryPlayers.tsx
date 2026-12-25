import { roleLabel } from "@/common/services/text.service";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";

type EntryPlayersProps = {
  players: TournamentEntryType["players"];
  /** For organisers: points out players without an account. */
  showNoAccount?: boolean;
};

/** A tournament line-up: each player with the role they take. */
export function EntryPlayers({ players, showNoAccount }: EntryPlayersProps) {
  return (
    <ul className="flex flex-wrap gap-gutter-sm">
      {players.map((player) => (
        <li
          key={player.memberId}
          className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface"
        >
          {player.username}
          {player.roleName && <span className="text-on-surface-variant"> · {roleLabel(player.roleName)}</span>}
          {showNoAccount && player.id === null && <span className="text-on-surface-variant"> · No account</span>}
        </li>
      ))}
    </ul>
  );
}
