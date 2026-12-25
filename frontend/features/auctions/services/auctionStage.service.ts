import { rupees } from "@/common/services/money.service";
import type { AuctionPlayerType, PlayerFieldType, RtmStageType } from "@/features/auctions/types/AuctionApiTypes";

const RTM_STEPS: Record<RtmStageType, number> = { OFFER: 1, FINAL_BID: 2, MATCH: 3 };

export const rtmTitle = (stage: RtmStageType) => `Right to Match · Step ${RTM_STEPS[stage]} of 3`;

/** What's being decided, worded for the auctioneer and viewers. */
export function rtmQuestion(stage: RtmStageType, rtmTeam: string, winner: string, bid: number) {
  switch (stage) {
    case "OFFER":
      return `Will ${rtmTeam} use its RTM card to match ${winner} at ${rupees(bid)}?`;
    case "FINAL_BID":
      return `${rtmTeam} is using its RTM card. ${winner} can make one final bid.`;
    case "MATCH":
      return `Will ${rtmTeam} match the final bid of ${rupees(bid)}?`;
  }
}

/** The player's filled-in fields, in order. */
export const detailsOf = (
  player: AuctionPlayerType,
  fields: PlayerFieldType[],
  shown: (field: PlayerFieldType) => boolean = () => true,
) =>
  fields
    .filter(shown)
    .map(({ key, label }) => ({ label, value: key ? player.details[key] : "" }))
    .filter(({ value }) => value);
