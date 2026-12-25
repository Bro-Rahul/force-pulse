import Image from "next/image";
import { User } from "lucide-react";
import { rupees } from "@/common/services/money.service";
import { rtmQuestion, rtmTitle } from "@/features/auctions/services/auctionStage.service";
import { stageColours } from "@/features/auctions/services/stageColours.service";
import { initialsOf } from "@/common/services/text.service";
import { uploadSrc } from "@/common/services/uploads.service";
import { cn } from "@/common/lib/utils";
import type { OverlayTeamType, OverlayType } from "@/features/auctions/types/AuctionApiTypes";

export const OVERLAY_WIDTH = 1920;
export const OVERLAY_HEIGHT = 1080;

/** What streaming apps' chroma key filters look for. */
export const GREEN_SCREEN = "#00b140";

/** More teams than this scroll past in the ticker. */
const STILL_TICKER = 6;

type PlayerProps = { overlay: OverlayType; player: NonNullable<OverlayType["player"]> };

/** The live layout at its full 1920 × 1080 size; the parent scales it. */
export function OverlayPicture({ overlay, scale }: { overlay: OverlayType; scale: number }) {
  const { player, look } = overlay;
  return (
    <div
      className="relative origin-top-left overflow-hidden text-(--stage-ink)"
      style={{ ...stageColours(look), width: OVERLAY_WIDTH, height: OVERLAY_HEIGHT, transform: `scale(${scale})` }}
    >
      {overlay.view === "TEAMS" ? (
        <TeamsBoard overlay={overlay} />
      ) : (
        <>
          {player && <PlayerView overlay={overlay} player={player} />}
          {look.live.purseTicker && overlay.teams.length > 0 && <PurseTicker teams={overlay.teams} />}
        </>
      )}
    </div>
  );
}

function PlayerView({ overlay, player }: PlayerProps) {
  const { status, look } = overlay;
  const { design, stamp } = look.live;
  return (
    <>
      {design === "LOWER_THIRD" && <LowerThird overlay={overlay} player={player} />}
      {design === "SIDE_CARD" && <SideCard overlay={overlay} player={player} />}
      {design === "SCORE_BUG" && <ScoreBug overlay={overlay} player={player} />}
      {design === "FULL_CARD" && <FullCard overlay={overlay} player={player} />}
      <RtmStrip overlay={overlay} />
      {stamp && (status === "SOLD" || status === "UNSOLD") && (
        // The key replays the stamp for each player and result.
        <div key={`${player.id}-${status}`} className="absolute inset-x-0 top-72 flex animate-auction-stamp justify-center">
          <p
            className={cn(
              "rounded-3xl border-8 px-20 py-8 font-display text-[160px] leading-none",
              status === "SOLD"
                ? "border-(--stage-accent-ink) bg-(--stage-accent) text-(--stage-accent-ink)"
                : "border-on-error bg-error text-on-error",
            )}
          >
            {status}
          </p>
        </div>
      )}
    </>
  );
}

/** The words and amount in the price box, the same in every design. */
function priceOf({ status, leadingTeam, currentBid, asking, soldByRtm, rtm, player }: OverlayType) {
  const amount = rupees(currentBid ?? asking ?? player?.basePrice ?? 0);
  if (status === "UNSOLD") return { label: "No bids", amount: "Unsold", team: null, asking: null };
  if (!leadingTeam) return { label: "Opening bid", amount, team: null, asking: null };
  return {
    label: `${status === "SOLD" ? `Sold${soldByRtm ? " by RTM" : ""} to` : "Bid by"} ${leadingTeam.name}`,
    amount,
    team: leadingTeam,
    asking: status === "BIDDING" && !rtm && asking !== null ? `Asking ${rupees(asking)}` : null,
  };
}

const playerLine = ({ overlay, player }: PlayerProps) =>
  [player.category, player.role].filter(Boolean).join(" · ") || overlay.auctionName;

function LowerThird({ overlay, player }: PlayerProps) {
  const { live } = overlay.look;
  const price = priceOf(overlay);
  return (
    <div
      className={cn(
        "absolute inset-x-16 flex h-60 overflow-hidden rounded-3xl bg-(--stage)",
        live.purseTicker ? "bottom-24" : "bottom-16",
      )}
    >
      {live.photo && <PlayerPhoto photo={player.photo} className="w-60 shrink-0" />}
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-3 px-12">
        <p className="truncate text-[28px] leading-9">{playerLine({ overlay, player })}</p>
        <p className="truncate font-display text-[60px] leading-18">{player.name}</p>
        {live.details && player.details.length > 0 ? (
          <Details details={player.details} className="h-12 flex-wrap overflow-hidden" />
        ) : (
          <p className="text-[28px] leading-9 tabular-nums">Base price {rupees(player.basePrice)}</p>
        )}
      </div>
      <div className="flex w-180 shrink-0 items-center gap-8 bg-(--stage-accent) px-10 text-(--stage-accent-ink)">
        {price.team && <OverlayLogo team={price.team} />}
        <div className="min-w-0">
          <p className="truncate text-[28px] leading-9">{price.label}</p>
          <p className="font-mono text-[52px] leading-16 font-semibold whitespace-nowrap tabular-nums">{price.amount}</p>
          {price.asking && <p className="text-[28px] leading-9 tabular-nums">{price.asking}</p>}
        </div>
      </div>
    </div>
  );
}

function SideCard({ overlay, player }: PlayerProps) {
  const { live } = overlay.look;
  const price = priceOf(overlay);
  return (
    <div
      className={cn(
        "absolute top-16 right-16 flex w-120 flex-col overflow-hidden rounded-3xl bg-(--stage)",
        live.purseTicker ? "max-h-230" : "max-h-237",
      )}
    >
      {live.photo && <PlayerPhoto photo={player.photo} className="h-90 shrink-0" />}
      <div className="flex min-h-0 flex-col gap-3 p-8">
        <p className="truncate text-[26px] leading-8">{playerLine({ overlay, player })}</p>
        <p className="line-clamp-2 shrink-0 font-display text-[48px] leading-14">{player.name}</p>
        <p className="shrink-0 text-[26px] leading-8 tabular-nums">Base price {rupees(player.basePrice)}</p>
        {live.details && <Details details={player.details} className="min-h-0 flex-wrap overflow-hidden" />}
      </div>
      <div className="shrink-0 bg-(--stage-accent) p-8 text-(--stage-accent-ink)">
        <p className="line-clamp-2 text-[26px] leading-8">{price.label}</p>
        <p className="font-mono text-[38px] leading-14 font-semibold whitespace-nowrap tabular-nums">{price.amount}</p>
        {price.asking && <p className="text-[26px] leading-8 tabular-nums">{price.asking}</p>}
      </div>
    </div>
  );
}

function ScoreBug({ overlay, player }: PlayerProps) {
  const price = priceOf(overlay);
  return (
    <div className="absolute top-12 left-12 flex h-28 max-w-400 overflow-hidden rounded-2xl bg-(--stage)">
      {overlay.look.live.photo && <PlayerPhoto photo={player.photo} className="w-28 shrink-0" />}
      <p className="min-w-0 self-center truncate px-8 font-display text-[40px] leading-14">{player.name}</p>
      <div className="flex shrink-0 flex-col justify-center bg-(--stage-accent) px-8 text-(--stage-accent-ink)">
        <p className="max-w-120 truncate text-[22px] leading-7">
          {overlay.status === "BIDDING" && price.team ? price.team.name : price.label}
        </p>
        <p className="font-mono text-[40px] leading-12 font-semibold whitespace-nowrap tabular-nums">{price.amount}</p>
      </div>
    </div>
  );
}

function FullCard({ overlay, player }: PlayerProps) {
  const { live } = overlay.look;
  const price = priceOf(overlay);
  return (
    <div className="absolute inset-x-60 top-56 flex h-160 overflow-hidden rounded-3xl bg-(--stage)">
      {live.photo && <PlayerPhoto photo={player.photo} className="w-120 shrink-0" />}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-4 px-14">
          <p className="truncate text-[32px] leading-10">{playerLine({ overlay, player })}</p>
          <p className="line-clamp-2 shrink-0 font-display text-[72px] leading-20">{player.name}</p>
          <p className="shrink-0 text-[30px] leading-10 tabular-nums">Base price {rupees(player.basePrice)}</p>
          {live.details && <Details details={player.details} className="max-h-27 flex-wrap overflow-hidden" />}
        </div>
        <div className="flex h-56 shrink-0 items-center gap-8 bg-(--stage-accent) px-14 text-(--stage-accent-ink)">
          {price.team && <OverlayLogo team={price.team} />}
          <div className="min-w-0">
            <p className="truncate text-[32px] leading-10">{price.label}</p>
            <p className="font-mono text-[60px] leading-18 font-semibold whitespace-nowrap tabular-nums">{price.amount}</p>
            {price.asking && <p className="text-[30px] leading-10 tabular-nums">{price.asking}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Kept clear of each design's own card. */
const RTM_PLACE = {
  LOWER_THIRD: "inset-x-16 bottom-88",
  SIDE_CARD: "bottom-24 left-16 right-160",
  SCORE_BUG: "inset-x-60 bottom-24",
  FULL_CARD: "inset-x-60 top-12",
};

function RtmStrip({ overlay }: { overlay: OverlayType }) {
  const { rtm, leadingTeam, currentBid } = overlay;
  if (!rtm || !leadingTeam || currentBid === null) return null;
  return (
    <div className={cn("absolute flex justify-center", RTM_PLACE[overlay.look.live.design])}>
      <div className="flex items-center gap-6 rounded-3xl border-4 border-(--stage-accent) bg-(--stage) px-10 py-4">
        <span className="shrink-0 rounded-xl bg-(--stage-accent) px-5 py-1 font-display text-[44px] leading-14 text-(--stage-accent-ink)">
          RTM
        </span>
        <div>
          <p className="text-[24px] leading-8">{rtmTitle(rtm.stage)}</p>
          <p className="line-clamp-2 text-[32px] leading-10 font-semibold">
            {rtmQuestion(rtm.stage, rtm.team.name, leadingTeam.name, currentBid)}
          </p>
        </div>
      </div>
    </div>
  );
}

function PurseTicker({ teams }: { teams: OverlayTeamType[] }) {
  const moving = teams.length > STILL_TICKER;
  const list = (copy: boolean) => (
    <ul aria-hidden={copy} className={cn("flex shrink-0 items-center", !moving && "w-full justify-around")}>
      {teams.map((team) => (
        <li key={team.id} className="px-8 text-[28px] whitespace-nowrap tabular-nums">
          {team.shortCode} <span className="font-mono font-semibold">{rupees(team.remaining)}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="absolute inset-x-0 bottom-0 h-16 overflow-hidden bg-(--stage)">
      {/* Two copies moving by half their width loop without a gap. */}
      <div
        className={cn("flex h-full", moving && "w-max min-w-[200%] animate-purse-ticker")}
        style={moving ? { animationDuration: `${teams.length * 4}s` } : undefined}
      >
        {list(false)}
        {moving && list(true)}
      </div>
    </div>
  );
}

/** Up to 32 teams: the cards get smaller as there are more. */
function TeamsBoard({ overlay }: { overlay: OverlayType }) {
  const { teams } = overlay;
  const columns = teams.length <= 8 ? 2 : teams.length <= 18 ? 3 : 4;
  return (
    <div className="absolute inset-16 flex flex-col justify-center gap-6">
      <p className="self-center rounded-full bg-(--stage-accent) px-12 py-4 font-display text-[48px] leading-14 text-(--stage-accent-ink)">
        Team purses
      </p>
      <ul className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {teams.map((team) => (
          <li key={team.id} className="flex items-center gap-5 rounded-2xl bg-(--stage) px-6 py-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[32px] leading-10">
                {columns === 4 ? team.shortCode : team.name}
              </span>
              <span className="block text-[22px] leading-7 tabular-nums">
                {team.players} of {team.maxPlayers} players
              </span>
            </span>
            <span className="font-mono text-[32px] font-semibold tabular-nums">{rupees(team.remaining)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Details({ details, className }: { details: { label: string; value: string }[]; className: string }) {
  if (details.length === 0) return null;
  return (
    <ul className={cn("flex gap-3", className)}>
      {details.map(({ label, value }) => (
        <li key={label} className="max-w-full truncate rounded-xl bg-(--stage-panel) px-4 py-1 text-[26px] leading-10 tabular-nums">
          {label} <span className="font-semibold">{value}</span>
        </li>
      ))}
    </ul>
  );
}

function PlayerPhoto({ photo, className }: { photo: string | null; className: string }) {
  const src = uploadSrc(photo);
  return (
    <div className={cn("relative flex items-center justify-center bg-(--stage-panel)", className)}>
      {src ? (
        <Image src={src} alt="" fill sizes="480px" unoptimized className="object-cover" />
      ) : (
        <User className="size-1/2" aria-hidden />
      )}
    </div>
  );
}

function OverlayLogo({ team }: { team: OverlayTeamType }) {
  const src = uploadSrc(team.logo);
  return (
    <div className="relative flex size-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-(--stage) font-display text-[56px] text-(--stage-ink)">
      {src ? <Image src={src} alt="" fill sizes="144px" unoptimized className="object-cover" /> : initialsOf(team.name)}
    </div>
  );
}
