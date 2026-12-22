"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Lock, LogOut, TriangleAlert, UserMinus, UserPlus, Users } from "lucide-react";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { TEAM_SPORTS } from "@/constants/teams";
import { pluralise, teamAdminName } from "@/lib/teams";
import type { Team, TeamPlayer, TeamSport } from "@/types/teams/TeamTypes";
import { PlayerInitials } from "./TeamVisuals";
import { CountBadge, TeamSectionCard } from "./TeamSectionCard";

type TeamRosterSectionProps = {
  team: Team;
  isAdmin: boolean;
  isMember: boolean;
  onAddPlayer: (player: Omit<TeamPlayer, "id">) => void;
  onRemovePlayer: (playerId: string) => void;
  onLeave: () => void;
  currentPlayerId: string;
};

/** The squad (no size limit). The Team Admin adds and removes players; anyone can leave. */
export function TeamRosterSection({ team, isAdmin, isMember, onAddPlayer, onRemovePlayer, onLeave, currentPlayerId }: TeamRosterSectionProps) {
  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const nextAdmin = team.players.find((player) => player.id !== currentPlayerId);

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const name = text("name");
    if (!name) return;
    onAddPlayer({ name, handle: text("handle"), sport: text("sport") as TeamSport });
    toast.success(`${name} added to the squad.`);
    form.reset();
  }

  function handleRemove(player: TeamPlayer) {
    onRemovePlayer(player.id);
    toast.success(`${player.name} removed from the squad.`);
  }

  function confirmLeave() {
    setConfirmingLeave(false);
    onLeave();
    toast.success(`You've left ${team.name}.`);
  }

  const leaveMessage = isAdmin
    ? nextAdmin
      ? `You're the Team Admin. Leaving hands admin access to ${nextAdmin.name} and removes you from the squad.`
      : "You're the only player. Leaving removes you from the squad and leaves the team without an admin."
    : `Leave ${team.name}? Your squad entry and roles will be removed.`;

  return (
    <TeamSectionCard
      title="Team roster"
      icon={Users}
      description="No player limit. Only the Team Admin can add or remove players."
      badge={<CountBadge>{pluralise(team.players.length, "player")} · Unlimited</CountBadge>}
      action={
        isMember && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmingLeave(true)}
            aria-expanded={confirmingLeave}
            className="border-error text-error hover:bg-error-container hover:text-on-error-container"
          >
            <LogOut aria-hidden />
            Leave team
          </Button>
        )
      }
    >
      {confirmingLeave && (
        <div
          role="alertdialog"
          aria-labelledby="leave-team-message"
          className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant bg-error-container px-gutter-lg py-gutter-md text-on-error-container"
        >
          <p id="leave-team-message" className="flex items-center gap-gutter-sm text-label-sm">
            <TriangleAlert className="size-5 shrink-0" aria-hidden />
            {leaveMessage}
          </p>
          <div className="flex items-center gap-gutter-sm">
            <Button type="button" variant="outline" onClick={() => setConfirmingLeave(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={confirmLeave} className="bg-error text-on-error hover:bg-error/90">
              Leave team
            </Button>
          </div>
        </div>
      )}

      {isAdmin ? (
        <div className="border-b border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md">
          <form onSubmit={handleAdd} className="grid grid-cols-1 items-end gap-gutter-sm md:grid-cols-12">
            <TextField label="Player full name" name="name" required placeholder="e.g. Kabir Sharma" className="md:col-span-4" />
            <TextField label="Handle / phone" name="handle" required placeholder="@kabir.s" className="md:col-span-3" />
            <SelectField
              label="Primary sport"
              name="sport"
              required
              placeholder="Choose a sport"
              options={TEAM_SPORTS}
              className="md:col-span-3"
            />
            <Button type="submit" className="h-11 w-full md:col-span-2">
              <UserPlus aria-hidden />
              Add player
            </Button>
          </form>
        </div>
      ) : (
        <p className="flex items-center gap-gutter-sm border-b border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-sm text-label-sm text-on-surface-variant">
          <Lock className="size-4.5 shrink-0 text-primary" aria-hidden />
          Only the Team Admin ({teamAdminName(team)}) can add or remove players.
        </p>
      )}

      {team.players.length > 0 ? (
        <ul className="divide-y divide-outline-variant">
          {team.players.map((player) => {
            const playerIsAdmin = player.id === team.adminId;
            const isMe = player.id === currentPlayerId;
            return (
              <li key={player.id} className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-sm">
                <div className="flex min-w-0 items-center gap-gutter-sm">
                  <PlayerInitials name={player.name} highlight={isMe} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="type-title-md text-on-surface">{player.name}</span>
                      {playerIsAdmin && <span className="badge badge-gold">Team Admin</span>}
                      {isMe && <span className="badge badge-sport">You</span>}
                    </div>
                    <span className="text-label-sm text-on-surface-variant">
                      {[player.handle, player.sport].filter(Boolean).join(" · ")}
                    </span>
                  </div>
                </div>
                {playerIsAdmin ? (
                  <span className="text-label-sm text-on-surface-variant">Owner</span>
                ) : (
                  isAdmin && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemove(player)}
                      aria-label={`Remove ${player.name}`}
                      className="text-error hover:bg-error-container hover:text-on-error-container"
                    >
                      <UserMinus aria-hidden />
                      Remove
                    </Button>
                  )
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="p-gutter-xl text-center type-body text-on-surface-variant">No players in this squad yet.</p>
      )}
    </TeamSectionCard>
  );
}

