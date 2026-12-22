"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, User } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import type { Team, TeamPlayer, TeamPlayerRole } from "@/types/teams/TeamTypes";
import { TeamProfileSection, type TeamProfileInput } from "./TeamProfileSection";
import { TeamRolesSection } from "./TeamRolesSection";
import { TeamRosterSection } from "./TeamRosterSection";
import { TeamBannerImage } from "./TeamVisuals";

let localId = 0;
const nextLocalId = (prefix: string) => `${prefix}-local-${++localId}`;

/**
 * Team page (Stitch "Team Profile, Roster & Player Meta"): banner, profile, roster and player roles.
 * Loaded from `GET /teams/{slug}`. Edits (profile, squad, roles) are still kept in local state only.
 */
export function TeamDetailView({ team: initialTeam, currentPlayerId }: { team: Team; currentPlayerId: string }) {
  const [team, setTeam] = useState(initialTeam);
  const isMember = team.players.some((player) => player.id === currentPlayerId);
  const isAdmin = isMember && team.adminId === currentPlayerId;

  const saveProfile = (profile: TeamProfileInput) => setTeam((current) => ({ ...current, ...profile }));

  const addPlayer = (player: Omit<TeamPlayer, "id">) =>
    setTeam((current) => ({ ...current, players: [...current.players, { ...player, id: nextLocalId("player") }] }));

  const removePlayer = (playerId: string) =>
    setTeam((current) => ({
      ...current,
      players: current.players.filter((player) => player.id !== playerId),
      roles: current.roles.filter((role) => role.playerId !== playerId),
    }));

  const addRole = (role: Omit<TeamPlayerRole, "id" | "playerId">) =>
    setTeam((current) => ({
      ...current,
      roles: [{ ...role, id: nextLocalId("role"), playerId: currentPlayerId }, ...current.roles],
    }));

  const leaveTeam = () =>
    setTeam((current) => {
      const players = current.players.filter((player) => player.id !== currentPlayerId);
      return {
        ...current,
        // An admin who leaves hands the team to the next player in the squad.
        adminId: current.adminId === currentPlayerId ? (players[0]?.id ?? "") : current.adminId,
        players,
        roles: current.roles.filter((role) => role.playerId !== currentPlayerId),
      };
    });

  return (
    <>
      <section aria-labelledby="team-name-heading" className="border-b border-primary-container bg-primary text-on-primary">
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
            <Link
              href={ROUTES.teams.root}
              className="inline-flex items-center gap-1.5 self-start rounded-sm text-label-sm text-secondary-container hover:underline focus-visible:outline-2 focus-visible:outline-secondary-container"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to my teams
            </Link>

            <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center">
              <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-inverse-primary/25 bg-primary-container sm:w-52">
                <TeamBannerImage name={team.name} banner={team.banner} sizes="(min-width: 640px) 208px, 100vw" priority />
              </div>
              <div className="flex min-w-0 flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {isAdmin ? (
                    <span className="badge badge-gold gap-1.5">
                      <ShieldCheck className="size-3.5" aria-hidden />
                      Team Admin access
                    </span>
                  ) : (
                    <span className="badge badge-gold gap-1.5">
                      <User className="size-3.5" aria-hidden />
                      {isMember ? "Player access · your roles only" : "Viewing as a non-member"}
                    </span>
                  )}
                  <span className="badge badge-success">Unlimited roster</span>
                </div>
                <h1 id="team-name-heading" className="type-headline-lg break-words text-on-primary">
                  {team.name}
                </h1>
                <p className="max-w-prose type-body text-on-primary/80">
                  Only the Team Admin can edit the team profile and add or remove players. Every player can edit their
                  own roles and standing.
                </p>
              </div>
            </div>
          </div>

          <dl className="flex shrink-0 items-center gap-gutter-lg rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container">
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">Players</dt>
              <dd className="type-mono text-secondary-container">{team.players.length}</dd>
            </div>
            <div className="h-8 w-px bg-inverse-primary/25" aria-hidden />
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">Squad cap</dt>
              <dd className="type-mono">None</dd>
            </div>
            <div className="h-8 w-px bg-inverse-primary/25" aria-hidden />
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">Home ground</dt>
              <dd className="type-label">{team.city || "Not added"}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <TeamProfileSection key={isAdmin ? "admin" : "player"} team={team} canEdit={isAdmin} onSave={saveProfile} />
          <TeamRosterSection
            team={team}
            isAdmin={isAdmin}
            isMember={isMember}
            onAddPlayer={addPlayer}
            onRemovePlayer={removePlayer}
            onLeave={leaveTeam}
            currentPlayerId={currentPlayerId}
          />
          <TeamRolesSection team={team} isMember={isMember} onAddRole={addRole} currentPlayerId={currentPlayerId} />
        </div>
      </div>
    </>
  );
}
