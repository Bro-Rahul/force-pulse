"use client";

import { useState } from "react";
import { CirclePlus, Pencil, Shield, Trash2 } from "lucide-react";
import { deleteTeamAction, saveTeamAction } from "@/app/(root)/auctions/actions";
import { TextField } from "@/components/onboarding/FormField";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { TeamLogo } from "@/components/teams/TeamVisuals";
import { BannerField } from "@/components/tournaments/BannerField";
import { Button } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";
import { rupees } from "@/lib/auctions";
import { pluralise } from "@/lib/teams";
import type { AuctionTeamType, AuctionType } from "@/types/auctions/AuctionApiTypes";
import { ConfirmButton } from "./ConfirmButton";

export function AuctionTeams({ auction }: { auction: AuctionType }) {
  const [editing, setEditing] = useState<number | null>(null);
  const [added, setAdded] = useState(0);
  const { pending, run } = useTeamAction();

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <TeamSectionCard title="Add a team" icon={CirclePlus} description={`Each starts with ${rupees(auction.purse)}.`}>
        {/* A new key gives an empty form for the next team. */}
        <TeamForm key={added} auctionId={auction.id} autoFocus={added > 0} onSaved={() => setAdded((count) => count + 1)} />
      </TeamSectionCard>

      <div className="lg:col-span-2">
        <TeamSectionCard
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
                    <TeamForm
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
        </TeamSectionCard>
      </div>
    </div>
  );
}

type TeamFormProps = {
  auctionId: number;
  team?: AuctionTeamType;
  autoFocus?: boolean;
  onSaved: () => void;
  onCancel?: () => void;
};

function TeamForm({ auctionId, team, autoFocus, onSaved, onCancel }: TeamFormProps) {
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => saveTeamAction(auctionId, team?.id ?? null, data), {
      success: team ? "Team saved." : "Team added.",
      onSuccess: onSaved,
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={pending} className="flex flex-col gap-gutter-md p-gutter-lg">
      <TextField
        label="Team name"
        name="name"
        required
        maxLength={60}
        autoFocus={autoFocus}
        defaultValue={team?.name}
        placeholder="Mumbai Lions"
        error={errors.name}
      />
      <TextField
        label="Short code"
        name="shortCode"
        required
        minLength={2}
        maxLength={5}
        autoCapitalize="characters"
        defaultValue={team?.shortCode}
        placeholder="MUM"
        hint="2 to 5 letters or numbers, shown on the live screens."
        error={errors.shortCode}
      />
      <BannerField
        label={team ? "Replace logo (optional)" : "Logo (optional)"}
        name="logo"
        hint="PNG, JPG or WebP, up to 1 MB"
        error={errors.logo}
        onError={(logo) => setErrors((current) => ({ ...current, logo }))}
      />
      <div className="flex flex-wrap justify-end gap-gutter-sm">
        {onCancel && (
          <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : team ? "Save team" : "Add team"}
        </Button>
      </div>
    </form>
  );
}
