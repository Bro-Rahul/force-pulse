import { rupees } from "@/common/services/money.service";
import type { AuctionTeamType, AuctionType } from "@/features/auctions/types/AuctionApiTypes";

/** Why this team can't bid the amount, or undefined when it can. The backend checks the same. */
export function cannotBid(team: AuctionTeamType, auction: AuctionType, amount: number): string | undefined {
  if (team.players >= auction.maxPlayers) return "Squad full";
  if (team.maxBid < amount) return `Only up to ${rupees(team.maxBid)}`;
}
