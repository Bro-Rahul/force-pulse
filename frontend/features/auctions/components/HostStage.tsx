import Image from "next/image";
import { User } from "lucide-react";
import { rupees } from "@/common/services/money.service";
import { detailsOf, rtmQuestion, rtmTitle } from "@/features/auctions/services/auctionStage.service";
import { uploadSrc } from "@/common/services/uploads.service";
import { cn } from "@/common/lib/utils";
import type { AuctionPlayerType, AuctionType } from "@/features/auctions/types/AuctionApiTypes";

const RECENT_BIDS = 5;
/** More teams than this go in two columns by short code, so they stay on one screen. */
const ONE_COLUMN = 10;

/**
 * The host screen's picture, in the auction's design. Its parent sets the stageColours. Sizes follow its own width
 * rather than the window's, so the small preview looks the same.
 */
export function HostStage({ auction }: { auction: AuctionType }) {
  const { design } = auction.layout.host;
  return (
    <div className="@container flex flex-1 flex-col">
      <div
        className={cn(
          "grid flex-1 grid-cols-1 gap-gutter-lg",
          design === "TEAM_WALL" && "@5xl:grid-cols-[minmax(0,1fr)_24rem] @7xl:grid-cols-[minmax(0,1fr)_30rem]",
          design === "BROADCAST" && "grid-rows-[1fr_auto]",
        )}
      >
        <OnTheBlock auction={auction} />
        {design === "TEAM_WALL" && <TeamWall auction={auction} />}
        {design === "BROADCAST" && <TeamStrip auction={auction} />}
      </div>
    </div>
  );
}

function OnTheBlock({ auction }: { auction: AuctionType }) {
  const player = auction.players.find(({ id }) => id === auction.currentPlayerId);
  const { design, photo } = auction.layout.host;
  if (!player) {
    return (
      <section aria-label="On the block" className="flex items-center justify-center rounded-3xl bg-(--stage-panel) p-gutter-xl">
        <p className="text-center type-headline-lg text-(--stage-ink)">Waiting for the next player</p>
      </section>
    );
  }

  if (design === "PLAYER_CARD") {
    return (
      <section
        aria-label="On the block"
        className={cn(
          "grid grid-cols-1 overflow-hidden rounded-3xl bg-(--stage-panel)",
          photo && "@5xl:grid-cols-[2fr_3fr]",
        )}
      >
        {photo && <Photo player={player} className="h-72 @5xl:h-full" />}
        <div className="flex min-w-0 flex-col">
          <div className="p-gutter-lg @5xl:p-gutter-xl">
            <Facts auction={auction} player={player} />
          </div>
          <Price auction={auction} player={player} />
          <RecentBids auction={auction} />
        </div>
      </section>
    );
  }

  const broadcast = design === "BROADCAST";
  return (
    <section
      aria-label="On the block"
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl bg-(--stage-panel)",
        broadcast && "@5xl:grid @5xl:grid-cols-2 @5xl:grid-rows-[1fr_auto]",
      )}
    >
      <div className="flex flex-col gap-gutter-lg p-gutter-lg @2xl:flex-row @2xl:items-center @5xl:p-gutter-xl">
        {photo && (
          <Photo player={player} className="size-32 shrink-0 rounded-2xl @2xl:size-48 @7xl:size-56" />
        )}
        <Facts auction={auction} player={player} />
      </div>
      <Price auction={auction} player={player} />
      <div className={cn(broadcast && "@5xl:col-span-2")}>
        <RecentBids auction={auction} />
      </div>
    </section>
  );
}

function Photo({ player, className }: { player: AuctionPlayerType; className: string }) {
  const src = uploadSrc(player.photo);
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden bg-(--stage)", className)}>
      {/* Uploads come straight from the backend, so they skip the image optimiser. */}
      {src ? (
        <Image src={src} alt="" fill sizes="800px" unoptimized className="object-cover" />
      ) : (
        <User className="size-20" aria-hidden />
      )}
    </div>
  );
}

function Facts({ auction, player }: { auction: AuctionType; player: AuctionPlayerType }) {
  const category = auction.categories.find(({ id }) => id === player.categoryId)?.name;
  const previous = auction.rtmCards > 0 && auction.teams.find(({ id }) => id === player.previousTeamId);
  const details = auction.layout.host.details ? detailsOf(player, auction.playerFields, ({ onHost }) => onHost) : [];
  return (
    <div className="flex min-w-0 flex-col gap-gutter-sm">
      <p className="text-body-lg">{[category, player.role].filter(Boolean).join(" · ")}</p>
      <h2 className="font-display text-[clamp(2rem,4.5cqw,4.5rem)] leading-tight wrap-break-word">{player.name}</h2>
      <p className="type-title-lg tabular-nums">
        Base price {rupees(player.basePrice)}
        {previous && ` · Previous team ${previous.shortCode}`}
      </p>
      {details.length > 0 && (
        <dl className="flex flex-wrap gap-gutter-sm">
          {details.map(({ label, value }) => (
            <div key={label} className="flex max-w-full items-baseline gap-gutter-xs rounded-xl bg-(--stage) px-gutter-sm py-1">
              <dt className="text-body-md">{label}</dt>
              <dd className="type-title-lg wrap-break-word tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function Price({ auction, player }: { auction: AuctionType; player: AuctionPlayerType }) {
  const { status, rtmStage } = auction;
  const [topBid] = auction.bids;
  const team = auction.teams.find(({ id }) => id === (player.teamId ?? topBid?.teamId));
  const rtmTeam = auction.teams.find(({ id }) => id === auction.rtmTeamId);

  return (
    <div
      role="status"
      className={cn(
        "flex flex-1 flex-col justify-center gap-gutter-sm p-gutter-lg @5xl:p-gutter-xl",
        status === "UNSOLD" ? "bg-error text-on-error" : "bg-(--stage-accent) text-(--stage-accent-ink)",
      )}
    >
      {status === "UNSOLD" ? (
        <p className="font-display text-[clamp(3rem,8cqw,8rem)] leading-none">Unsold</p>
      ) : (
        <>
          {rtmStage && rtmTeam && team && topBid && (
            <div className="mb-gutter-sm flex flex-col gap-gutter-xs rounded-2xl bg-(--stage) p-gutter-md text-(--stage-ink)">
              <p className="type-label">{rtmTitle(rtmStage)}</p>
              <p className="type-headline-md wrap-break-word">
                {rtmQuestion(rtmStage, rtmTeam.name, team.name, topBid.amount)}
              </p>
            </div>
          )}
          <p className="type-headline-md">
            {status === "SOLD"
              ? player.soldByRtm
                ? "Sold with Right to Match for"
                : "Sold for"
              : topBid
                ? "Current bid"
                : "Opening bid"}
          </p>
          <p className="font-mono text-[clamp(2.25rem,6cqw,7rem)] leading-none font-semibold tabular-nums">
            {rupees(player.soldPrice ?? topBid?.amount ?? auction.asking ?? player.basePrice)}
          </p>
          <p className="font-display text-[clamp(1.5rem,3cqw,3rem)] leading-tight wrap-break-word">
            {team ? `${status === "SOLD" ? "to " : ""}${team.name}` : "No bids yet"}
          </p>
          {status === "BIDDING" && topBid && auction.asking !== null && (!rtmStage || rtmStage === "FINAL_BID") && (
            <p className="mt-gutter-sm self-start rounded-2xl bg-(--stage) px-gutter-lg py-gutter-sm type-headline-md text-(--stage-ink) tabular-nums">
              {rtmStage ? "Final bid" : "Now asking"} <span className="font-mono">{rupees(auction.asking)}</span>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function RecentBids({ auction }: { auction: AuctionType }) {
  if (!auction.layout.host.recentBids || auction.status !== "BIDDING" || auction.bids.length === 0) return null;
  const codes = new Map(auction.teams.map(({ id, shortCode }) => [id, shortCode]));
  return (
    <ol aria-label="Latest bids, newest first" className="flex flex-wrap gap-gutter-sm p-gutter-lg">
      {auction.bids.slice(0, RECENT_BIDS).map((bid) => (
        <li key={bid.amount} className="rounded-full bg-(--stage) px-gutter-md py-1.5 type-mono">
          {codes.get(bid.teamId)} {rupees(bid.amount)}
        </li>
      ))}
    </ol>
  );
}

/** Each team with how it stands on the next bid. */
function standings(auction: AuctionType) {
  const leader = auction.status === "BIDDING" ? auction.bids[0]?.teamId : undefined;
  return auction.teams.map((team) => {
    const leading = team.id === leader;
    const full = team.players >= auction.maxPlayers;
    const out = !leading && auction.asking !== null && team.maxBid < auction.asking;
    const note = leading ? "highest bid" : full ? "squad full" : out ? "can't bid" : null;
    return { team, leading, full, note };
  });
}

const rtmLeft = (auction: AuctionType, left: number) => (auction.rtmCards > 0 ? ` · ${left} RTM` : "");

function TeamWall({ auction }: { auction: AuctionType }) {
  const compact = auction.teams.length > ONE_COLUMN;
  return (
    <section aria-label="Teams">
      <ul className={cn("grid grid-cols-1 gap-gutter-sm", compact && "@7xl:grid-cols-2")}>
        {standings(auction).map(({ team, leading, full, note }) => (
          <li
            key={team.id}
            className={cn(
              "flex items-center justify-between gap-gutter-md rounded-xl bg-(--stage-panel) px-gutter-md py-1.5",
              leading && "bg-(--stage-accent) text-(--stage-accent-ink)",
            )}
          >
            <div className="min-w-0">
              <p className="type-title-lg wrap-break-word">{compact ? team.shortCode : team.name}</p>
              <p className="text-body-md tabular-nums">
                {team.players} of {auction.maxPlayers} players
                {rtmLeft(auction, team.rtmLeft)}
                {note && ` · ${note}`}
              </p>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <p className="font-mono text-title-lg">{rupees(team.remaining)}</p>
              <p className="text-body-md">{full ? "Done" : `Bids up to ${rupees(team.maxBid)}`}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TeamStrip({ auction }: { auction: AuctionType }) {
  return (
    <section aria-label="Teams">
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-gutter-sm">
        {standings(auction).map(({ team, leading, note }) => (
          <li
            key={team.id}
            className={cn(
              "rounded-xl bg-(--stage-panel) px-gutter-md py-gutter-xs tabular-nums",
              leading && "bg-(--stage-accent) text-(--stage-accent-ink)",
            )}
          >
            <p className="type-title-lg">{team.shortCode}</p>
            <p className="font-mono text-title-lg">{rupees(team.remaining)}</p>
            <p className="text-body-md">
              {note ?? `${team.players} of ${auction.maxPlayers} players`}
              {rtmLeft(auction, team.rtmLeft)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
