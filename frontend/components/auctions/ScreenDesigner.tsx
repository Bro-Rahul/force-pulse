"use client";

import { useEffect, useRef, useState } from "react";
import { Palette } from "lucide-react";
import { saveLayoutAction } from "@/app/(root)/auctions/actions";
import { TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { Button } from "@/components/ui/button";
import { HOST_DESIGNS, LIVE_DESIGNS, SCREEN_THEMES } from "@/constants/auctions";
import { useTeamAction } from "@/hooks/useTeamAction";
import { detailsOf } from "@/lib/auctionStage";
import { stageColours } from "@/lib/stageColours";
import { cn } from "@/lib/utils";
import type {
  AuctionPlayerType,
  AuctionTeamType,
  AuctionType,
  OverlayType,
  ScreenLayoutType,
} from "@/types/auctions/AuctionApiTypes";
import { HostStage } from "./HostStage";
import { GREEN_SCREEN, OVERLAY_HEIGHT, OVERLAY_WIDTH, OverlayPicture } from "./OverlayPicture";

/** Colours, designs and what's shown on the three live screens, with a preview of each choice before it's saved. */
export function ScreenDesigner({ auction }: { auction: AuctionType }) {
  const { pending, run } = useTeamAction();
  const [layout, setLayout] = useState(auction.layout);
  const { control, host, live } = layout;
  const changed = JSON.stringify(layout) !== JSON.stringify(auction.layout);

  const setControl = (part: Partial<ScreenLayoutType["control"]>) =>
    setLayout((current) => ({ ...current, control: { ...current.control, ...part } }));
  const setHost = (part: Partial<ScreenLayoutType["host"]>) =>
    setLayout((current) => ({ ...current, host: { ...current.host, ...part } }));
  const setLive = (part: Partial<ScreenLayoutType["live"]>) =>
    setLayout((current) => ({ ...current, live: { ...current.live, ...part } }));

  const sample = sampleOf({ ...auction, layout });

  return (
    <TeamSectionCard
      title="Design your screens"
      icon={Palette}
      description="Save to update every open screen."
      action={
        <Button
          type="button"
          disabled={pending || !changed}
          onClick={() => run(() => saveLayoutAction(auction.id, layout), { success: "Screens updated." })}
        >
          {pending ? "Saving…" : changed ? "Save screens" : "Saved"}
        </Button>
      }
    >
      <div className="flex flex-col divide-y divide-outline-variant">
        <fieldset className="p-gutter-lg">
          <legend className="float-left mb-gutter-md w-full type-title-md text-on-surface">
            Colours for the host screen and live layout
          </legend>
          <div className="clear-both flex flex-wrap gap-gutter-sm">
            {SCREEN_THEMES.map(({ name, background, accent }) => (
              <button
                key={name}
                type="button"
                aria-pressed={layout.background === background && layout.accent === accent}
                onClick={() => setLayout((current) => ({ ...current, background, accent }))}
                className="chip cursor-pointer gap-gutter-xs"
              >
                <span className="flex overflow-hidden rounded-full border border-outline-variant" aria-hidden>
                  <span className="size-4" style={{ background }} />
                  <span className="size-4" style={{ background: accent }} />
                </span>
                {name}
              </button>
            ))}
          </div>
          <div className="mt-gutter-md flex flex-wrap gap-gutter-lg">
            {(["background", "accent"] as const).map((key) => (
              <label key={key} className="inline-flex items-center gap-gutter-sm type-label text-on-surface">
                <input
                  type="color"
                  value={layout[key]}
                  onChange={(event) => {
                    const colour = event.target.value;
                    setLayout((current) => ({ ...current, [key]: colour }));
                  }}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-outline-variant bg-surface-container-lowest p-1"
                />
                {key === "background" ? "Background colour" : "Price box colour"}
              </label>
            ))}
          </div>
        </fieldset>

        <Settings title="Host screen" designs={HOST_DESIGNS} design={host.design} onDesign={(design) => setHost({ design })}
          preview={
            <Preview label="Host screen preview" width={1440} height={810}>
              {(scale) => (
                <div
                  className="flex origin-top-left flex-col overflow-hidden bg-(--stage) p-gutter-lg text-(--stage-ink)"
                  style={{ ...stageColours(layout), width: 1440, height: 810, transform: `scale(${scale})` }}
                >
                  <HostStage auction={sample.auction} />
                </div>
              )}
            </Preview>
          }
        >
          <Toggle label="Player photo" checked={host.photo} onChange={(photo) => setHost({ photo })} />
          <Toggle label="Player fields" checked={host.details} onChange={(details) => setHost({ details })} />
          <Toggle label="Latest bids" checked={host.recentBids} onChange={(recentBids) => setHost({ recentBids })} />
        </Settings>

        <Settings title="Live layout" designs={LIVE_DESIGNS} design={live.design} onDesign={(design) => setLive({ design })}
          preview={
            <Preview
              label="Live layout preview"
              width={OVERLAY_WIDTH}
              height={OVERLAY_HEIGHT}
              background={live.greenScreen ? GREEN_SCREEN : undefined}
            >
              {(scale) => <OverlayPicture overlay={sample.overlay} scale={scale} />}
            </Preview>
          }
        >
          <Toggle label="Player photo" checked={live.photo} onChange={(photo) => setLive({ photo })} />
          {live.design !== "SCORE_BUG" && (
            <Toggle label="Player fields" checked={live.details} onChange={(details) => setLive({ details })} />
          )}
          <Toggle label="Big SOLD and UNSOLD stamp" checked={live.stamp} onChange={(stamp) => setLive({ stamp })} />
          <Toggle
            label="Team purses along the bottom"
            checked={live.purseTicker}
            onChange={(purseTicker) => setLive({ purseTicker })}
          />
          <Toggle
            label="Green screen, for apps that can't show a see-through page"
            checked={live.greenScreen}
            onChange={(greenScreen) => setLive({ greenScreen })}
          />
        </Settings>

        <fieldset className="p-gutter-lg">
          <legend className="float-left mb-gutter-md w-full type-title-md text-on-surface">Control screen</legend>
          <div className="clear-both flex flex-col gap-gutter-sm">
            <Toggle
              label="Player queue on the right"
              checked={control.queueOnRight}
              onChange={(queueOnRight) => setControl({ queueOnRight })}
            />
            <Toggle label="Team purses" checked={control.showPurses} onChange={(showPurses) => setControl({ showPurses })} />
          </div>
        </fieldset>
      </div>
    </TeamSectionCard>
  );
}

type SettingsProps<T extends string> = {
  title: string;
  designs: Record<T, { name: string; text: string }>;
  design: T;
  onDesign: (design: T) => void;
  preview: React.ReactNode;
  children: React.ReactNode;
};

function Settings<T extends string>({ title, designs, design, onDesign, preview, children }: SettingsProps<T>) {
  return (
    <section aria-label={title} className="grid grid-cols-1 gap-gutter-lg p-gutter-lg lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-gutter-md">
        <h3 className="type-title-md text-on-surface">{title}</h3>
        <div role="group" aria-label={`${title} design`} className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          {(Object.keys(designs) as T[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={design === key}
              onClick={() => onDesign(key)}
              className="flex cursor-pointer flex-col rounded-xl border border-outline-variant p-gutter-md text-left transition-state hover:border-primary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-surface-variant"
            >
              <span className="type-label text-on-surface">{designs[key].name}</span>
              <span className="text-label-sm text-on-surface-variant">{designs[key].text}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-gutter-sm">{children}</div>
      </div>
      {preview}
    </section>
  );
}

const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) => (
  <label className="inline-flex items-center gap-gutter-sm text-body-md text-on-surface">
    <input
      type="checkbox"
      className="size-4 shrink-0 accent-primary"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
    {label}
  </label>
);

type PreviewProps = {
  label: string;
  width: number;
  height: number;
  background?: string;
  children: (scale: number) => React.ReactNode;
};

/** A full-size screen shrunk to fit the column. */
function Preview({ label, width, height, background, children }: PreviewProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    // Also runs when the tab holding it is opened, because its width was 0 until then.
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, [width]);
  return (
    <figure className="flex min-w-0 flex-col gap-gutter-xs">
      <div
        ref={box}
        role="img"
        aria-label={label}
        className={cn("overflow-hidden rounded-xl", !background && "bg-surface-container-highest")}
        style={{ aspectRatio: `${width} / ${height}`, background }}
      >
        <div inert aria-hidden>
          {children(scale)}
        </div>
      </div>
      <figcaption className="text-label-sm text-on-surface-variant">Preview with a made-up bid.</figcaption>
    </figure>
  );
}

/** The first player in the middle of bidding, made up where the auction has nothing yet. */
function sampleOf(auction: AuctionType): { auction: AuctionType; overlay: OverlayType } {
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
