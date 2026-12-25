"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Maximize, WifiOff } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { useOverlayStream } from "@/features/auctions/hooks/useOverlayStream";
import { reloadAuction } from "@/features/auctions/repository/liveAuction.repo";
import { stageColours } from "@/features/auctions/services/stageColours.service";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { HostStage } from "@/features/auctions/components/HostStage";

/** What the auctioneer reads from: large, nothing to press, and always in step with the control screen. */
export function HostScreen({ auction: loaded }: { auction: AuctionType }) {
  const [auction, setAuction] = useState(loaded);
  const requests = useRef(0);

  // The live layout's stream is public, so it only says that something changed. The rest is loaded as the owner.
  async function reload() {
    const request = ++requests.current;
    try {
      const next = await reloadAuction(loaded.id);
      // Skips an answer that a later change has overtaken.
      if (next && request === requests.current) setAuction(next);
    } catch {
      // The next change, or reconnecting, loads it again.
    }
  }
  // A replaced link arrives with the reloaded auction, and is then followed instead.
  const connected = useOverlayStream(auction.overlayToken, { onChange: reload, onGone: reload });

  const count = (status: string) => auction.players.filter((player) => player.status === status).length;

  return (
    <main
      className="flex min-h-screen flex-col gap-gutter-lg bg-(--stage) p-gutter-md text-(--stage-ink) lg:p-gutter-xl"
      style={stageColours(auction.layout)}
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="min-w-0">
          <Link
            href={ROUTES.auctions.detail(auction.id)}
            className="inline-flex items-center gap-gutter-xs text-label-sm hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Auction setup
          </Link>
          <h1 className="type-headline-md wrap-break-word text-(--stage-ink)">{auction.name}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          {!connected && (
            <p role="status" className="badge badge-error gap-gutter-xs">
              <WifiOff className="size-3.5" aria-hidden />
              Connecting…
            </p>
          )}
          <p className="type-label tabular-nums">
            {count("PENDING")} to come · {count("SOLD")} sold · {count("UNSOLD")} unsold
          </p>
          <button
            type="button"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen?.().catch(() => {});
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-gutter-xs rounded-full border border-current px-gutter-md type-label transition-state hover:bg-(--stage-panel) focus-visible:outline-2 focus-visible:outline-current"
          >
            <Maximize className="size-4" aria-hidden />
            Full screen
          </button>
        </div>
      </header>

      <HostStage auction={auction} />
    </main>
  );
}
