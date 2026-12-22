"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import { enterTournamentAction } from "@/app/(root)/teams/actions";
import type { OpenCategory } from "@/app/(root)/teams/data";
import { SelectField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";
import { pluralise, type RoleOption } from "@/lib/teams";
import { categorySummary } from "@/lib/tournaments";
import type { InvitedPlayerType, TeamPlayerType } from "@/types/teams/TeamApiTypes";
import { RoleSelect } from "./RoleSelect";

type EnterTournamentFormProps = {
  teamId: number;
  members: TeamPlayerType[];
  /** Players the owner added who have no account. */
  added: InvitedPlayerType[];
  roles: RoleOption[];
  categories: OpenCategory[];
};

/** Owner only: pick a live tournament, who plays, and each player's role there. */
export function EnterTournamentForm({ teamId, members, added, roles, categories }: EnterTournamentFormProps) {
  const { pending, run } = useTeamAction();
  const [categoryId, setCategoryId] = useState("");
  const [left, setLeft] = useState<string[]>([]);
  /** Roles changed just for this tournament; everyone else keeps their team role. */
  const [roleChanges, setRoleChanges] = useState<Record<string, number | null>>({});

  // Member and added-player ids can be the same number, so each gets its own key.
  const players = [
    ...members.map(({ id, username, roleId }) => ({ key: `m${id}`, playerId: id, invitedPlayerId: null, username, roleId })),
    ...added.map(({ id, name, roleId }) => ({ key: `a${id}`, playerId: null, invitedPlayerId: id, username: name, roleId })),
  ];
  const category = categories.find((item) => String(item.id) === categoryId);
  const playing = players.filter((player) => !left.includes(player.key));
  const min = category?.playersPerTeam ?? 0;
  const max = min + (category?.substitutesAllow ?? 0);
  const roleOf = (player: (typeof players)[number]) =>
    player.key in roleChanges ? roleChanges[player.key]! : player.roleId;
  const needsCheck =
    category !== undefined &&
    (category.genderFormat !== "MIXED" || category.ageFormat !== "OPEN_FOR_ALL") &&
    playing.some((player) => player.playerId === null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!category) return;
    const lineUp = playing.map((player) => ({
      playerId: player.playerId,
      invitedPlayerId: player.invitedPlayerId,
      roleId: roleOf(player),
    }));
    run(() => enterTournamentAction(category.tournamentSlug, category.slug, teamId, lineUp), {
      success: `Your team is in ${category.tournamentName}.`,
      onSuccess: () => setCategoryId(""),
    });
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={pending} className="flex flex-col gap-gutter-md p-gutter-lg">
      <SelectField
        label="Tournament"
        name="categoryId"
        required
        placeholder="Choose a tournament"
        value={categoryId}
        onChange={(event) => setCategoryId(event.target.value)}
        options={categories.map((item) => ({
          value: String(item.id),
          label: `${item.tournamentName} · ${categorySummary(item)}`,
        }))}
      />

      {category && (
        <>
          <fieldset className="flex flex-col gap-gutter-xs">
            <legend className="mb-gutter-xs type-label text-on-surface">Who&apos;s playing, and in which role?</legend>
            <ul className="divide-y divide-outline-variant rounded-lg border border-outline-variant">
              {players.map((player) => {
                const isPlaying = !left.includes(player.key);
                return (
                  <li
                    key={player.key}
                    className="flex flex-col justify-between gap-gutter-sm px-gutter-md py-gutter-sm sm:flex-row sm:items-center"
                  >
                    <label className="flex min-w-0 cursor-pointer items-center gap-gutter-sm py-gutter-xs type-body text-on-surface">
                      <input
                        type="checkbox"
                        checked={isPlaying}
                        onChange={() =>
                          setLeft(isPlaying ? [...left, player.key] : left.filter((key) => key !== player.key))
                        }
                        className="size-5 shrink-0 accent-primary"
                      />
                      <span className="min-w-0 wrap-break-word">{player.username}</span>
                    </label>
                    <RoleSelect
                      playerName={player.username}
                      roles={roles}
                      value={roleOf(player)}
                      disabled={pending || !isPlaying}
                      onChange={(roleId) => setRoleChanges({ ...roleChanges, [player.key]: roleId })}
                    />
                  </li>
                );
              })}
            </ul>
          </fieldset>
          {needsCheck && (
            <p className="type-body text-on-surface-variant">
              This tournament has age or gender rules. We can&apos;t check players without an account, so make sure they
              fit before you enter.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <p aria-live="polite" className="type-body text-on-surface-variant">
              {pluralise(playing.length, "player")} chosen. This tournament needs{" "}
              {min === max ? `exactly ${min}` : `${min} to ${max}`}.
            </p>
            <Button
              type="submit"
              variant="secondary"
              disabled={pending || playing.length < min || playing.length > max}
            >
              <Trophy aria-hidden />
              {pending ? "Entering…" : "Enter tournament"}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
