"use client";

import { useState } from "react";
import { CirclePlus, Pencil, Shield, Trash2 } from "lucide-react";
import { deleteTeamAction } from "@/features/auctions/actions";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TeamLogo } from "@/common/components/TeamLogo";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { rupees } from "@/common/services/money.service";
import { pluralise } from "@/common/services/text.service";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { AuctionTeamForm } from "./AuctionTeamForm";
import { ConfirmButton } from "@/common/components/ConfirmButton";

export function AuctionTeams({ auction }: { auction: AuctionType }) {
  const [editing, setEditing] = useState<number | null>(null);
  const [added, setAdded] = useState(0);
  const { pending, run } = useServerAction();

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <SectionCard title="Add a team" icon={CirclePlus} description={`Each starts with ${rupees(auction.purse)}.`}>
        {/* A new key gives an empty form for the next team. */}
        <AuctionTeamForm key={added} auctionId={auction.id} autoFocus={added > 0} onSaved={() => setAdded((count) => count + 1)} />
      </SectionCard>

      <div className="lg:col-span-2">
        <SectionCard
          title="Teams"
          icon={Shield}
          badge={<CountBadge>{pluralise(auction.teams.length, "team")}</CountBadge>}
        >
          {auction.teams.length === 0 ? (
            <p className="p-gutter-xl text-center type-body text-on-surface-variant">
              No teams yet. Add at least two to start the auction.
            </p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {auction.teams.map((team) =>
                editing === team.id ? (
                  <li key={team.id}>
                    <AuctionTeamForm
                      auctionId={auction.id}
                      team={team}
                      autoFocus
                      onSaved={() => setEditing(null)}
                      onCancel={() => setEditing(null)}
                    />
                  </li>
                ) : (
                  <li key={team.id} className="flex flex-wrap items-center gap-gutter-md px-gutter-lg py-gutter-md">
                    <TeamLogo name={team.name} logo={team.logo} />
                    <div className="min-w-0 flex-1">
                      <p className="type-title-md wrap-break-word text-on-surface">
                        {team.name} <span className="type-mono text-on-surface-variant">{team.shortCode}</span>
                      </p>
                      <p className="text-label-sm tabular-nums text-on-surface-variant">
                        {pluralise(team.players, "player")} · {rupees(team.remaining)} left
                        {auction.rtmCards > 0 && ` · ${team.rtmLeft} RTM left`}
                      </p>
                    </div>
                    <div className="flex gap-gutter-xs">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${team.name}`}
                        onClick={() => setEditing(team.id)}
                      >
                        <Pencil aria-hidden />
                      </Button>
                      <ConfirmButton
                        label={`Remove ${team.name}`}
                        variant="ghost"
                        size="icon"
                        confirmText="Remove"
                        pending={pending}
                        onConfirm={() =>
                          run(() => deleteTeamAction(auction.id, team.id), { success: `${team.name} removed.` })
                        }
                      >
                        <Trash2 aria-hidden />
                      </ConfirmButton>
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
