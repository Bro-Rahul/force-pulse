import { detailsOf } from "./auctionStage.service";
import type { AuctionPlayerType, AuctionTeamType, AuctionType, OverlayType } from "@/features/auctions/types/AuctionApiTypes";

/** The first player in the middle of bidding, made up where the auction has nothing yet. */
export function sampleOf(auction: AuctionType): { auction: AuctionType; overlay: OverlayType } {
  const base = auction.players[0];
  const player: AuctionPlayerType = {
    ...(base ?? {
      id: 0,
      name: "Player name",
      photo: null,
      role: null,
      categoryId: null,
      basePrice: auction.basePrice,
      previousTeamId: null,
    }),
    status: "PENDING",
    teamId: null,
    soldPrice: null,
    soldByRtm: false,
    details: Object.fromEntries(auction.playerFields.map(({ key }) => [key ?? "", (key && base?.details[key]) || "24"])),
  };
  const teams: AuctionTeamType[] =
    auction.teams.length > 0
      ? auction.teams
      : ["One", "Two"].map((name, index) => ({
          id: -1 - index,
          name: `Team ${name}`,
          shortCode: `T${index + 1}`,
          logo: null,
          players: 0,
          spent: 0,
          remaining: auction.purse,
          maxBid: auction.purse,
          rtmLeft: auction.rtmCards,
        }));
  const bid = player.basePrice;
  const asking = bid + (auction.bidSteps[0]?.step ?? 0);
  const shown: AuctionType = {
    ...auction,
    teams,
    players: [player],
    status: "BIDDING",
    currentPlayerId: player.id,
    bids: [{ teamId: teams[0].id, amount: bid }],
    nextBid: asking,
    asking,
    rtmStage: null,
    rtmTeamId: null,
  };
  const overlayTeams = teams.map((team) => ({ ...team, maxPlayers: auction.maxPlayers }));
  const { background, accent, live } = auction.layout;
  return {
    auction: shown,
    overlay: {
      auctionName: auction.name,
      view: "PLAYER",
      status: "BIDDING",
      player: {
        ...player,
        category: auction.categories.find(({ id }) => id === player.categoryId)?.name ?? null,
        details: detailsOf(player, auction.playerFields, ({ onLive }) => onLive),
      },
      currentBid: bid,
      asking,
      leadingTeam: overlayTeams[0],
      soldByRtm: false,
      rtm: null,
      teams: overlayTeams,
      look: { background, accent, live },
    },
  };
}
