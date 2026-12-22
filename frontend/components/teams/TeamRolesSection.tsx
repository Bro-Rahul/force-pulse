"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { CirclePlus, IdCard, Lock, Search } from "lucide-react";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { TEAM_SPORT_ICONS, TEAM_SPORTS } from "@/constants/teams";
import { findPlayer, pluralise, shortNameOf } from "@/lib/teams";
import type { Team, TeamPlayerRole, TeamSport } from "@/types/teams/TeamTypes";
import { PlayerInitials } from "./TeamVisuals";
import { CountBadge, TeamSectionCard } from "./TeamSectionCard";

type TeamRolesSectionProps = {
  team: Team;
  isMember: boolean;
  onAddRole: (role: Omit<TeamPlayerRole, "id" | "playerId">) => void;
  currentPlayerId: string;
};

type SportFilter = TeamSport | "all";

/** Every player's sport roles and standing, filterable by sport and name. Each player adds their own. */
export function TeamRolesSection({ team, isMember, onAddRole, currentPlayerId }: TeamRolesSectionProps) {
  const [sport, setSport] = useState<SportFilter>("all");
  const [query, setQuery] = useState("");
  const me = findPlayer(team, currentPlayerId);
  const myJersey = team.roles.find((role) => role.playerId === currentPlayerId)?.jersey ?? "";

  const needle = query.trim().toLowerCase();
  const visible = team.roles.filter((role) => {
    const name = findPlayer(team, role.playerId)?.name.toLowerCase() ?? "";
    return (sport === "all" || role.sport === sport) && (!needle || name.includes(needle));
  });

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const standing = text("standing");
    const roleSport = text("sport") as TeamSport;
    if (!standing || !roleSport) return;
    onAddRole({ sport: roleSport, standing, jersey: text("jersey") || "00", details: text("details") });
    toast.success(`Added your ${roleSport.toLowerCase()} role: ${standing}.`);
    form.reset();
  }

  return (
    <TeamSectionCard
      title="Player roles and standing"
      icon={IdCard}
      description="Filter by sport or player name. Each player adds and edits their own sport roles."
      badge={<CountBadge>{pluralise(visible.length, "role")}</CountBadge>}
      action={<span className="badge badge-gold">Managed by each player</span>}
    >
      <div className="flex flex-col justify-between gap-gutter-md border-b border-outline-variant px-gutter-lg py-gutter-md md:flex-row md:items-center">
        <div role="group" aria-label="Filter roles by sport" className="flex flex-wrap items-center gap-gutter-sm">
          <button type="button" className="chip" aria-pressed={sport === "all"} onClick={() => setSport("all")}>
            All sports
          </button>
          {TEAM_SPORTS.map((option) => {
            const Icon = TEAM_SPORT_ICONS[option];
            return (
              <button
                key={option}
                type="button"
                className="chip"
                aria-pressed={sport === option}
                onClick={() => setSport(option)}
              >
                <Icon className="size-4" aria-hidden />
                {option}
              </button>
            );
          })}
        </div>
        <div className="relative w-full shrink-0 md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-on-surface-variant"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by player name…"
            aria-label="Filter by player name"
            className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest py-2 pr-3 pl-9 text-body-md text-on-surface transition-state placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-2 focus:outline-primary/20"
          />
        </div>
      </div>

      {isMember && me && (
        <div className="border-b border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md">
          <form onSubmit={handleAdd} className="grid grid-cols-1 items-end gap-gutter-sm md:grid-cols-12">
            <SelectField
              label={`My sport (${shortNameOf(me.name)})`}
              name="sport"
              required
              placeholder="Sport"
              options={TEAM_SPORTS}
              className="md:col-span-2"
            />
            <TextField
              label="Role / standing"
              name="standing"
              required
              placeholder="e.g. Captain · Opening batter"
              className="md:col-span-3"
            />
            <TextField
              label="Jersey #"
              name="jersey"
              mono
              inputMode="numeric"
              maxLength={3}
              defaultValue={myJersey}
              className="md:col-span-1"
            />
            <TextField
              label="Playing details"
              name="details"
              placeholder="e.g. Right-hand top-order batter; leads the toss."
              className="md:col-span-4"
            />
            <Button type="submit" className="h-11 w-full md:col-span-2">
              <CirclePlus aria-hidden />
              Add my role
            </Button>
          </form>
        </div>
      )}

      {visible.length > 0 ? (
        <table className="w-full text-left">
          <thead className="hidden border-b border-outline-variant bg-surface-container-low md:table-header-group">
            <tr className="text-label-sm text-on-surface-variant">
              <th scope="col" className="w-3/12 px-gutter-lg py-2 font-semibold">Player</th>
              <th scope="col" className="w-2/12 px-gutter-sm py-2 font-semibold">Sport</th>
              <th scope="col" className="w-3/12 px-gutter-sm py-2 font-semibold">Role / standing</th>
              <th scope="col" className="w-3/12 px-gutter-sm py-2 font-semibold">Playing details</th>
              <th scope="col" className="w-1/12 px-gutter-lg py-2 text-right font-semibold">Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {visible.map((role) => (
              <RoleRow
                key={role.id}
                role={role}
                playerName={findPlayer(team, role.playerId)?.name ?? "Former player"}
                isMine={role.playerId === currentPlayerId}
              />
            ))}
          </tbody>
        </table>
      ) : (
        <p className="p-gutter-xl text-center type-body text-on-surface-variant">
          No player roles match this sport and name.
        </p>
      )}
    </TeamSectionCard>
  );
}

/** A table row on desktop, a stacked block on mobile. */
function RoleRow({ role, playerName, isMine }: { role: TeamPlayerRole; playerName: string; isMine: boolean }) {
  const cell = "block px-gutter-lg md:table-cell md:px-gutter-sm md:py-gutter-sm";

  return (
    <tr className="block py-gutter-sm md:table-row md:py-0">
      <td className="block px-gutter-lg md:table-cell md:py-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <PlayerInitials name={playerName} highlight={isMine} small />
          <div>
            <span className="block type-title-md text-on-surface">{playerName}</span>
            <span className="type-mono text-on-surface-variant">#{role.jersey}</span>
          </div>
        </div>
      </td>
      <td className={`${cell} pt-gutter-sm md:pt-gutter-sm`}>
        <span className="badge badge-sport">{role.sport}</span>
      </td>
      <td className={`${cell} pt-gutter-xs type-title-md text-on-surface md:pt-gutter-sm`}>{role.standing}</td>
      <td className={`${cell} type-body text-on-surface-variant`}>{role.details}</td>
      <td className="block px-gutter-lg pt-gutter-xs md:table-cell md:py-gutter-sm md:text-right">
        {isMine ? (
          <span className="inline-flex rounded-sm bg-secondary-container px-2 py-0.5 text-label-sm text-on-secondary-container">
            You
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-sm border border-outline-variant px-2 py-0.5 text-label-sm text-on-surface-variant">
            <Lock className="size-3.5" aria-hidden />
            Player
          </span>
        )}
      </td>
    </tr>
  );
}
