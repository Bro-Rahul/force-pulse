"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Cast, Gavel, Mic, Minus, Plus, RotateCcw, Shuffle, Undo2, User } from "lucide-react";
import { commandAction } from "@/app/(root)/auctions/actions";
import { TextField } from "@/components/onboarding/FormField";
import { TeamLogo } from "@/components/teams/TeamVisuals";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import { groupDigits, parseRupees, rupees } from "@/lib/auctions";
import { detailsOf, rtmQuestion, rtmTitle } from "@/lib/auctionStage";
import { uploadSrc } from "@/lib/tournaments";
import { cn } from "@/lib/utils";
import type {
  AuctionCommandType,
  AuctionPlayerType,
  AuctionTeamType,
  AuctionType,
} from "@/types/auctions/AuctionApiTypes";
import { PlayerStatusBadge } from "./PlayerStatusBadge";

type Send = (command: AuctionCommandType, onDone?: () => void) => void;
type PanelProps = { auction: AuctionType; pending: boolean; send: Send };

const panelClass = "rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-card";

/** Runs the auction: the queue, the player on the block in the middle, and team purses. The layout can swap the sides. */
export function ControlScreen({ auction: loaded }: { auction: AuctionType }) {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  // Each click returns the whole auction. It's shown until the page itself loads a newer one.
  const [latest, setLatest] = useState({ loaded, auction: loaded });
  const blockRef = useRef<HTMLDivElement>(null);
  const auction = latest.loaded === loaded ? latest.auction : loaded;
  const { queueOnRight, showPurses } = auction.layout.control;

  // On a phone the queue is below the player it brings on, so go up to them once they're shown.
  useEffect(() => {
    const block = blockRef.current;
    if (block && block.getBoundingClientRect().top < 0) block.scrollIntoView();
  }, [auction.currentPlayerId]);

  const send: Send = (command, onDone) =>
    run(() => commandAction(auction.id, command), {
      onSuccess: (result) => {
        setLatest({ loaded, auction: result.auction });
        onDone?.();
      },
      // Most likely changed in another window, so show how it really stands.
      onFailure: () => router.refresh(),
    });

  return (
    <main className="flex min-h-screen flex-col bg-surface-container-low">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md bg-primary px-gutter-md py-gutter-sm text-on-primary lg:px-gutter-lg">
        <div className="min-w-0">
          <Link
            href={ROUTES.auctions.detail(auction.id)}
            className="inline-flex items-center gap-gutter-xs text-label-sm text-on-primary/80 hover:text-on-primary"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Auction setup
          </Link>
          <h1 className="type-title-lg wrap-break-word text-on-primary">{auction.name}</h1>
        </div>
        <nav aria-label="Other screens" className="flex flex-wrap gap-gutter-md type-label">
          <a
            href={ROUTES.auctions.host(auction.id)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-gutter-xs hover:underline"
          >
            <Mic className="size-4" aria-hidden />
            Host screen
          </a>
          <a
            href={ROUTES.auctions.overlay(auction.overlayToken)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-gutter-xs hover:underline"
          >
            <Cast className="size-4" aria-hidden />
            Live layout
          </a>
        </nav>
        <div role="group" aria-label="Live layout shows" className="flex flex-wrap items-center gap-gutter-sm">
          <span className="text-label-sm">Live layout shows</span>
          {(["PLAYER", "TEAMS"] as const).map((view) => (
            <button
              key={view}
              type="button"
              disabled={pending}
              aria-pressed={auction.overlayView === view}
              onClick={() => send({ action: "SWITCH_OVERLAY", overlayView: view })}
              className="h-9 cursor-pointer rounded-full border border-on-primary/40 px-gutter-md type-label transition-state hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-on-primary aria-pressed:border-transparent aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container"
            >
              {view === "PLAYER" ? "Player" : "Team purses"}
            </button>
          ))}
        </div>
      </header>

      <div
        className={cn(
          "grid flex-1 grid-cols-1 items-start gap-gutter-md p-gutter-md",
          showPurses
            ? "lg:grid-cols-[18rem_minmax(0,1fr)_18rem] xl:grid-cols-[20rem_minmax(0,1fr)_20rem]"
            : queueOnRight
              ? "lg:grid-cols-[minmax(0,1fr)_20rem]"
              : "lg:grid-cols-[20rem_minmax(0,1fr)]",
        )}
      >
        <div className={cn("order-2", queueOnRight ? "lg:order-3" : "lg:order-1")}>
          <Queue auction={auction} pending={pending} send={send} />
        </div>
        <div ref={blockRef} className="order-1 lg:order-2">
          <Block auction={auction} pending={pending} send={send} />
        </div>
        {showPurses && (
          <div className={cn("order-3", queueOnRight && "lg:order-1")}>
            <Purses auction={auction} />
          </div>
        )}
      </div>
    </main>
  );
}

const randomOf = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const QUEUE_TABS = [
  { status: "PENDING", label: "Queue" },
  { status: "UNSOLD", label: "Unsold" },
  { status: "SOLD", label: "Sold" },
] as const;

function Queue({ auction, pending, send }: PanelProps) {
  const [status, setStatus] = useState<AuctionPlayerType["status"]>("PENDING");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const inCategory = auction.players.filter((player) => !category || String(player.categoryId ?? "none") === category);
  const term = search.trim().toLowerCase();
  const shown = inCategory.filter((player) => player.status === status && player.name.toLowerCase().includes(term));
  const waiting = inCategory.filter((player) => player.status === "PENDING" && player.id !== auction.currentPlayerId);
  const bidding = auction.status === "BIDDING";

  return (
    <section aria-label="Players" className={panelClass}>
      <div className="flex flex-col gap-gutter-sm border-b border-outline-variant p-gutter-md">
        <div role="group" aria-label="Show players" className="flex gap-gutter-xs">
          {QUEUE_TABS.map((tab) => (
            <button
              key={tab.status}
              type="button"
              aria-pressed={status === tab.status}
              onClick={() => setStatus(tab.status)}
              className="chip flex-1 cursor-pointer justify-center px-gutter-sm tabular-nums"
            >
              {tab.label} {inCategory.filter((player) => player.status === tab.status).length}
            </button>
          ))}
        </div>
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-10 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md text-on-surface focus:border-primary focus:outline-2 focus:outline-primary/20"
        >
          <option value="">All categories</option>
          {auction.categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
          <option value="none">No category</option>
        </select>
        <input
          type="search"
          aria-label="Find a player"
          placeholder="Find a player"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-10 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md text-on-surface focus:border-primary focus:outline-2 focus:outline-primary/20"
        />
        {status === "UNSOLD" ? (
          <Button
            type="button"
            variant="outline"
            disabled={pending || bidding || !auction.players.some((player) => player.status === "UNSOLD")}
            onClick={() => send({ action: "RETURN_ALL_UNSOLD" }, () => setStatus("PENDING"))}
          >
            <RotateCcw aria-hidden />
            Put all unsold back in the queue
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={pending || bidding || waiting.length === 0}
            onClick={() => send({ action: "SELECT_PLAYER", playerId: randomOf(waiting).id })}
          >
            <Shuffle aria-hidden />
            Pick a random player
          </Button>
        )}
      </div>
      <ul className="max-h-[60vh] divide-y divide-outline-variant overflow-y-auto">
        {shown.map((player) => {
          const current = player.id === auction.currentPlayerId;
          return (
            <li key={player.id} className={cn("flex items-center gap-gutter-sm p-gutter-sm pl-gutter-md", current && "bg-surface-variant")}>
              <span className="min-w-0 flex-1">
                <span className="block type-label wrap-break-word text-on-surface">{player.name}</span>
                {player.status === "SOLD" ? (
                  <PlayerStatusBadge player={player} teams={auction.teams} />
                ) : (
                  <span className="block text-label-sm tabular-nums text-on-surface-variant">
                    {[player.role, rupees(player.basePrice)].filter(Boolean).join(" · ")}
                  </span>
                )}
              </span>
              {player.status === "PENDING" ? (
                <Button
                  type="button"
                  variant={current ? "ghost" : "outline"}
                  disabled={pending || current || bidding}
                  aria-label={current ? `${player.name} is on now` : `Bring on ${player.name}`}
                  onClick={() => send({ action: "SELECT_PLAYER", playerId: player.id })}
                >
                  {current ? "On now" : "Bring on"}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={pending || bidding}
                  aria-label={`Put ${player.name} back in the queue`}
                  title="Put back in the queue"
                  onClick={() => send({ action: "RETURN_PLAYER", playerId: player.id })}
                >
                  <RotateCcw aria-hidden />
                </Button>
              )}
            </li>
          );
        })}
        {shown.length === 0 && (
          <li className="p-gutter-lg text-center type-body text-on-surface-variant">No players here.</li>
        )}
      </ul>
    </section>
  );
}

/** The player on the block, with the bid buttons. */
function Block({ auction, pending, send }: PanelProps) {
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

/** The price the auctioneer asks for: one bid step up or down, or any amount typed in. */
function AskingPrice({ auction, pending, send }: PanelProps) {
  const [typed, setTyped] = useState("");
  const amount = parseRupees(typed);
  const nextBid = auction.nextBid ?? 0;
  const error = typed && (amount === null || amount < nextBid) ? `Enter ${rupees(nextBid)} or more` : undefined;
  const { asking, raiseTo, lowerTo } = auction;

  const step = (to: number | null, label: string, icon: React.ReactNode) => (
    <Button
      type="button"
      size="lg"
      variant="outline"
      className="shrink-0 [&_svg]:size-6"
      disabled={pending || to === null}
      aria-label={to === null ? label : `${label} to ${rupees(to)}`}
      onClick={() => to !== null && send({ action: "ASK", amount: to })}
    >
      {icon}
    </Button>
  );

  return (
    <div className="flex flex-col gap-gutter-md">
      <div role="group" aria-label="Asking price" className="flex items-center justify-between gap-gutter-sm">
        {step(lowerTo, "Decrease", <Minus aria-hidden />)}
        <p role="status" className="min-w-0 text-center">
          <span className="block text-label-sm text-on-surface-variant">Asking price</span>
          <span className="block font-mono text-headline-md font-semibold break-all tabular-nums text-primary">
            {rupees(asking ?? 0)}
          </span>
        </p>
        {step(raiseTo, "Increase", <Plus aria-hidden />)}
      </div>
      <form
        className="flex items-start gap-gutter-sm"
        onSubmit={(event) => {
          event.preventDefault();
          if (amount !== null && !error) send({ action: "ASK", amount }, () => setTyped(""));
        }}
      >
        <TextField
          label="Ask for another amount (₹)"
          mono
          inputMode="numeric"
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={() => amount !== null && setTyped(groupDigits(amount))}
          error={error}
          className="flex-1"
        />
        <Button type="submit" variant="outline" className="mt-6" disabled={pending || amount === null || Boolean(error)}>
          Set
        </Button>
      </form>
    </div>
  );
}

type RtmPanelProps = PanelProps & { rtmTeam: AuctionTeamType; winner: AuctionTeamType; bid: number };

/** Takes the place of the bid buttons while the previous team decides whether to match. */
function RtmPanel({ auction, rtmTeam, winner, bid, pending, send }: RtmPanelProps) {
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

/** Why this team can't bid the amount, or undefined when it can. The backend checks the same. */
function cannotBid(team: AuctionTeamType, auction: AuctionType, amount: number): string | undefined {
  if (team.players >= auction.maxPlayers) return "Squad full";
  if (team.maxBid < amount) return `Only up to ${rupees(team.maxBid)}`;
}

function Purses({ auction }: { auction: AuctionType }) {
  return (
    <section aria-labelledby="purses-heading" className={panelClass}>
      <h2 id="purses-heading" className="border-b border-outline-variant p-gutter-md type-title-lg text-on-surface">
        Team purses
      </h2>
      <ul className="divide-y divide-outline-variant">
        {auction.teams.map((team) => (
          <li key={team.id} className="flex flex-col gap-gutter-xs p-gutter-md">
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="min-w-0 type-label wrap-break-word text-on-surface">{team.name}</span>
              <span className="type-mono text-primary">{rupees(team.remaining)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-variant" aria-hidden>
              <div className="h-full rounded-full bg-primary" style={{ width: `${(team.remaining / auction.purse) * 100}%` }} />
            </div>
            <p className="text-label-sm tabular-nums text-on-surface-variant">
              {team.players} of {auction.maxPlayers} players
              {team.players < auction.minPlayers && ` · needs ${auction.minPlayers - team.players} more`}
              {auction.rtmCards > 0 && ` · ${team.rtmLeft} RTM left`}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
