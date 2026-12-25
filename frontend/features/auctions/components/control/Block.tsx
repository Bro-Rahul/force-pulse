"use client";

import Image from "next/image";
import { Gavel, Undo2, User } from "lucide-react";
import { TeamLogo } from "@/common/components/TeamLogo";
import { Button } from "@/common/components/ui/button";
import { cn } from "@/common/lib/utils";
import { detailsOf } from "@/features/auctions/services/auctionStage.service";
import { cannotBid } from "@/features/auctions/services/bidding.service";
import { rupees } from "@/common/services/money.service";
import { uploadSrc } from "@/common/services/uploads.service";
import { AskingPrice } from "./AskingPrice";
import { panelClass, type PanelProps } from "./panel";
import { RtmPanel } from "./RtmPanel";

/** The player on the block, with the bid buttons. */
export function Block({ auction, pending, send }: PanelProps) {
  const player = auction.players.find(({ id }) => id === auction.currentPlayerId);

  if (!player) {
    const left = auction.players.filter(({ status }) => status === "PENDING").length;
    return (
      <section aria-label="On the block" className={cn(panelClass, "flex flex-col items-center gap-gutter-sm p-gutter-xl text-center")}>
        <Gavel className="size-10 text-primary" aria-hidden />
        <h2 className="type-headline-md text-primary">{left > 0 ? "Bring on a player" : "The queue is empty"}</h2>
        <p className="type-body text-on-surface-variant">
          {left > 0
            ? "Choose one from the queue, or pick one at random."
            : "Put unsold players back in the queue for another round, or see the results in auction setup."}
        </p>
      </section>
    );
  }

  const bidding = auction.status === "BIDDING";
  const [topBid] = auction.bids;
  const team = auction.teams.find(({ id }) => id === (player.teamId ?? topBid?.teamId));
  const photo = uploadSrc(player.photo);
  const asking = auction.asking ?? 0;
  const rtmTeam = auction.teams.find(({ id }) => id === auction.rtmTeamId);
  const details = detailsOf(player, auction.playerFields);
  const category = auction.categories.find(({ id }) => id === player.categoryId)?.name;

  return (
    <section aria-label="On the block" className={cn(panelClass, "overflow-hidden")}>
      <div className="flex flex-col gap-gutter-lg p-gutter-lg sm:flex-row">
        <div className="relative flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-variant text-primary sm:size-44">
          {/* Uploads come straight from the backend, so they skip the image optimiser. */}
          {photo ? (
            <Image src={photo} alt="" fill sizes="176px" unoptimized className="object-cover" />
          ) : (
            <User className="size-16" aria-hidden />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <div className="flex flex-wrap gap-gutter-xs">
            {category && <span className="badge badge-gold">{category}</span>}
            {player.role && <span className="badge badge-sport">{player.role}</span>}
          </div>
          <h2 className="type-headline-lg wrap-break-word text-primary">{player.name}</h2>
          <p className="type-body tabular-nums text-on-surface-variant">Base price {rupees(player.basePrice)}</p>
          {details.length > 0 && (
            <p className="text-label-sm wrap-break-word tabular-nums text-on-surface-variant">
              {details.map(({ label, value }) => `${label} ${value}`).join(" · ")}
            </p>
          )}
          <div role="status" className="mt-auto">
            {auction.status === "UNSOLD" ? (
              <p className="type-headline-md text-error">Unsold</p>
            ) : (
              <>
                <p className="text-label-sm text-on-surface-variant">
                  {auction.status === "SOLD" ? (player.soldByRtm ? "Sold by RTM for" : "Sold for") : topBid ? "Current bid" : "Opening bid"}
                </p>
                <p className="font-mono text-headline-lg font-semibold tabular-nums text-primary">
                  {rupees(player.soldPrice ?? topBid?.amount ?? asking)}
                </p>
                <p className="type-title-md wrap-break-word text-on-surface">
                  {team ? `${auction.status === "SOLD" ? "to " : ""}${team.name}` : "No bids yet"}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {bidding && auction.rtmStage && rtmTeam && team && topBid && (
        <RtmPanel auction={auction} rtmTeam={rtmTeam} winner={team} bid={topBid.amount} pending={pending} send={send} />
      )}

      {bidding && !auction.rtmStage && (
        <div className="flex flex-col gap-gutter-md border-t border-outline-variant bg-surface-container-low p-gutter-lg">
          <AskingPrice auction={auction} pending={pending} send={send} />
          <h3 className="type-title-md tabular-nums text-on-surface">Tap the team that bids {rupees(asking)}</h3>
          <ul className="grid grid-cols-2 gap-gutter-sm xl:grid-cols-3">
            {auction.teams.map((bidder) => {
              const leading = bidder.id === topBid?.teamId;
              const reason = leading ? "Highest bid" : cannotBid(bidder, auction, asking);
              return (
                <li key={bidder.id}>
                  <button
                    type="button"
                    disabled={pending || Boolean(reason)}
                    onClick={() => send({ action: "BID", teamId: bidder.id, amount: asking })}
                    className={cn(
                      "flex h-full w-full cursor-pointer items-center gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-sm text-left transition-state hover:border-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed",
                      leading ? "border-gold-accent bg-secondary-container" : reason && "opacity-60",
                    )}
                  >
                    <span className="hidden sm:block">
                      <TeamLogo name={bidder.name} logo={bidder.logo} />
                    </span>
                    <span className="min-w-0">
                      <span className={cn("block type-title-md", leading ? "text-on-secondary-container" : "text-on-surface")}>
                        {bidder.shortCode}
                      </span>
                      <span
                        className={cn(
                          "block text-label-sm tabular-nums",
                          leading ? "text-on-secondary-container" : "text-on-surface-variant",
                        )}
                      >
                        {reason ?? `Up to ${rupees(bidder.maxBid)}`}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {rtmTeam && (
            <p className="type-body text-on-surface-variant">
              {rtmTeam.name}{" "}
              {auction.rtmCanMatch ? "can use Right to Match after you press Sold." : "has an RTM card, but can't afford this bid."}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-gutter-sm border-t border-outline-variant p-gutter-lg sm:grid-cols-3">
        <Button
          type="button"
          size="lg"
          variant="outline"
          className="col-span-2 sm:col-span-1"
          disabled={pending}
          onClick={() => send({ action: "UNDO" })}
        >
          <Undo2 aria-hidden />
          Undo
        </Button>
        <Button
          type="button"
          size="lg"
          variant="destructive"
          disabled={pending || !bidding || Boolean(topBid)}
          onClick={() => send({ action: "UNSOLD" })}
        >
          Unsold
        </Button>
        <Button
          type="button"
          size="lg"
          variant="secondary"
          disabled={pending || !bidding || !topBid || auction.rtmStage !== null}
          onClick={() => send({ action: "SOLD" })}
        >
          <Gavel aria-hidden />
          Sold
        </Button>
      </div>
    </section>
  );
}
