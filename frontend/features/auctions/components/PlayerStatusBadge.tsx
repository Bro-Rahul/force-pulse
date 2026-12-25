import { rupees } from "@/common/services/money.service";
import type { AuctionPlayerType, AuctionTeamType } from "@/features/auctions/types/AuctionApiTypes";

/** "In the queue", "Unsold", or the team and price. */
export function PlayerStatusBadge({ player, teams }: { player: AuctionPlayerType; teams: AuctionTeamType[] }) {
  if (player.status === "SOLD") {
    const team = teams.find(({ id }) => id === player.teamId);
    return (
      <span className="badge badge-success tabular-nums">
        {team?.shortCode} · {rupees(player.soldPrice ?? 0)}
        {player.soldByRtm && " · RTM"}
      </span>
    );
  }
  return player.status === "UNSOLD" ? (
    <span className="badge badge-error">Unsold</span>
  ) : (
    <span className="badge badge-sport">In the queue</span>
  );
}
