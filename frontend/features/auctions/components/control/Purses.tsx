"use client";

import { rupees } from "@/common/services/money.service";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { panelClass } from "./panel";

export function Purses({ auction }: { auction: AuctionType }) {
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
