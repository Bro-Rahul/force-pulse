"use client";

import { useState } from "react";
import { RotateCcw, Shuffle } from "lucide-react";
import { PlayerStatusBadge } from "@/features/auctions/components/PlayerStatusBadge";
import { Button } from "@/common/components/ui/button";
import { cn } from "@/common/lib/utils";
import { rupees } from "@/common/services/money.service";
import type { AuctionPlayerType } from "@/features/auctions/types/AuctionApiTypes";
import { panelClass, type PanelProps } from "./panel";

const randomOf = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const QUEUE_TABS = [
  { status: "PENDING", label: "Queue" },
  { status: "UNSOLD", label: "Unsold" },
  { status: "SOLD", label: "Sold" },
] as const;

export function Queue({ auction, pending, send }: PanelProps) {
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
