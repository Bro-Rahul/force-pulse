"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Cast, Mic } from "lucide-react";
import { commandAction } from "@/features/auctions/actions";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { cn } from "@/common/lib/utils";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { Block } from "./Block";
import type { Send } from "./panel";
import { Purses } from "./Purses";
import { Queue } from "./Queue";

/** Runs the auction: the queue, the player on the block in the middle, and team purses. The layout can swap the sides. */
export function ControlScreen({ auction: loaded }: { auction: AuctionType }) {
  const router = useRouter();
  const { pending, run } = useServerAction();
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
