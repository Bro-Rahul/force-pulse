"use client";

import { useState } from "react";
import { withdrawEntryAction } from "@/app/(root)/teams/actions";
import { Button } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";
import type { TournamentEntryType } from "@/types/teams/TeamApiTypes";
import { EntryPlayers } from "./EntryPlayers";

/** Tournaments this team has entered. The owner can withdraw, which asks for a second click. */
export function TeamEntries({ entries, isOwner }: { entries: TournamentEntryType[]; isOwner: boolean }) {
  const { pending, run } = useTeamAction();
  const [confirming, setConfirming] = useState<number | null>(null);

  if (entries.length === 0) {
    return (
      <p className="p-gutter-xl text-center type-body text-on-surface-variant">
        This team hasn&apos;t entered a tournament yet.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-outline-variant">
      {entries.map((entry) => (
        <li key={entry.id} className="flex flex-col gap-gutter-sm p-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="min-w-0 type-title-md wrap-break-word text-on-surface">
              {[entry.tournamentName, entry.divisionName].filter(Boolean).join(" · ")}
            </h3>
            {isOwner &&
              (confirming === entry.id ? (
                <div className="flex gap-gutter-sm">
                  <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(null)}>
                    Stay in
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={pending}
                    onClick={() => run(() => withdrawEntryAction(entry.id), { success: "Team withdrawn." })}
                  >
                    Yes, withdraw
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Withdraw from ${entry.tournamentName}`}
                  onClick={() => setConfirming(entry.id)}
                >
                  Withdraw
                </Button>
              ))}
          </div>
          <EntryPlayers players={entry.players} />
        </li>
      ))}
    </ul>
  );
}
