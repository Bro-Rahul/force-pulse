"use client";

import { Users } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { roleLabel } from "@/common/services/text.service";
import { playerNotes } from "@/features/tournaments/services/liveBoard.service";
import { TO_BE_DECIDED } from "@/features/tournaments/services/matches.service";
import { matchFormat } from "@/features/tournaments/services/tournaments.service";
import { useLiveBoard } from "./LiveMatchProvider";

/** Both teams' players, with what each did in the match. */
export function Lineups() {
  const { match, events, entries, tournament } = useLiveBoard();

  return (
    <SectionCard tinted title="Lineups" icon={Users} description={matchFormat(tournament.sportDetail) ?? undefined}>
      <div className="grid grid-cols-1 gap-gutter-lg p-gutter-md sm:p-gutter-lg md:grid-cols-2">
        {([match.teamA, match.teamB] as const).map((team, index) => {
          const players = entries.find(({ id }) => id === team?.id)?.players ?? [];
          return (
            <section key={index} className="flex min-w-0 flex-col gap-gutter-sm">
              <h3 className="type-title-md wrap-break-word text-primary">{team?.name ?? TO_BE_DECIDED}</h3>
              {players.length === 0 ? (
                <p className="type-body text-on-surface-variant">No players have been added yet.</p>
              ) : (
                <ul className="divide-y divide-outline-variant rounded-xl border border-outline-variant bg-surface-container-low">
                  {players.map(({ memberId, username, roleName }) => {
                    const { scoring, other } = playerNotes(events, memberId);
                    return (
                      <li key={memberId} className="flex items-center justify-between gap-gutter-sm px-gutter-md py-2">
                        <span className="min-w-0 type-body wrap-break-word text-on-surface">
                          {username}
                          {roleName && <span className="text-on-surface-variant"> ({roleLabel(roleName)})</span>}
                        </span>
                        <span className="flex shrink-0 flex-wrap justify-end gap-x-gutter-sm text-label-sm text-on-surface-variant">
                          {scoring && <span className="text-success dark:text-primary">{scoring}</span>}
                          {other && <span>{other}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </SectionCard>
  );
}
