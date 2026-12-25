"use client";

import { Button } from "@/common/components/ui/button";
import { rtmQuestion, rtmTitle } from "@/features/auctions/services/auctionStage.service";
import { cannotBid } from "@/features/auctions/services/bidding.service";
import { rupees } from "@/common/services/money.service";
import type { AuctionTeamType } from "@/features/auctions/types/AuctionApiTypes";
import { AskingPrice } from "./AskingPrice";
import { type PanelProps } from "./panel";

type RtmPanelProps = PanelProps & { rtmTeam: AuctionTeamType; winner: AuctionTeamType; bid: number };

/** Takes the place of the bid buttons while the previous team decides whether to match. */
export function RtmPanel({ auction, rtmTeam, winner, bid, pending, send }: RtmPanelProps) {
  const stage = auction.rtmStage;
  if (!stage) return null;
  const asking = auction.asking ?? 0;
  const finalBidBlocked = cannotBid(winner, auction, asking);
  const [yes, no] = {
    OFFER: [`Yes, ${rtmTeam.shortCode} uses RTM`, `No, sell to ${winner.shortCode}`],
    FINAL_BID: [`${winner.shortCode} bids ${rupees(asking)}`, `No higher bid, ${rtmTeam.shortCode} buys for ${rupees(bid)}`],
    MATCH: [`Yes, ${rtmTeam.shortCode} buys for ${rupees(bid)}`, `No, sell to ${winner.shortCode}`],
  }[stage];
  const blocked =
    stage === "FINAL_BID"
      ? finalBidBlocked && `${winner.name}: ${finalBidBlocked.toLowerCase()}`
      : !auction.rtmCanMatch && `${rtmTeam.name} can't afford ${rupees(bid)}`;

  return (
    <section
      aria-label="Right to Match"
      className="flex flex-col gap-gutter-md border-t border-outline-variant bg-secondary-container p-gutter-lg text-on-secondary-container"
    >
      <div role="status">
        <p className="type-label">{rtmTitle(stage)}</p>
        <p className="type-title-lg wrap-break-word">{rtmQuestion(stage, rtmTeam.name, winner.name, bid)}</p>
      </div>
      {stage === "FINAL_BID" && (
        <div className="rounded-xl bg-surface-container-lowest p-gutter-md">
          <AskingPrice auction={auction} pending={pending} send={send} />
        </div>
      )}
      {blocked && <p className="type-label">{blocked}</p>}
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <Button
          type="button"
          size="lg"
          className="h-auto min-h-12 whitespace-normal"
          disabled={pending || Boolean(blocked)}
          onClick={() => send(stage === "FINAL_BID" ? { action: "RTM_YES", amount: asking } : { action: "RTM_YES" })}
        >
          {yes}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          className="h-auto min-h-12 whitespace-normal"
          disabled={pending}
          onClick={() => send({ action: "RTM_NO" })}
        >
          {no}
        </Button>
      </div>
    </section>
  );
}
