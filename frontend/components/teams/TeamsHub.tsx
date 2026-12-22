"use client";

import { useState } from "react";
import { CirclePlus, Shield, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pluralise } from "@/lib/teams";
import type { TeamSummaryType } from "@/types/teams/TeamApiTypes";
import { CreateTeamForm } from "./CreateTeamForm";
import { TeamCard } from "./TeamCard";
import { CountBadge, TeamSectionCard } from "./TeamSectionCard";

type TeamsHubProps = {
  /** `GET /teams` for the signed-in user. */
  teams: TeamSummaryType[];
  currentUserId: number;
};

/** Teams hub (Stitch "Create & My Teams"): stats banner, create form and the user's teams from the backend. */
export function TeamsHub({ teams, currentUserId }: TeamsHubProps) {
  const [formOpen, setFormOpen] = useState(true);
  const adminCount = teams.filter((team) => team.teamAdminId === currentUserId).length;

  return (
    <>
      <section aria-labelledby="teams-hub-heading" className="border-b border-primary-container bg-primary text-on-primary">
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
          <div className="flex flex-col gap-gutter-xs">
            <span className="badge badge-gold gap-1.5 self-start">
              <Users className="size-3.5" aria-hidden />
              Teams hub
            </span>
            <h1 id="teams-hub-heading" className="type-headline-lg text-on-primary">
              My teams and squads
            </h1>
            <p className="max-w-prose type-body text-on-primary/80">
              Create a team with no player limit, manage your squad as Team Admin, and let every player edit their own
              sport roles.
            </p>
          </div>

          <dl className="flex shrink-0 flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container">
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">My teams</dt>
              <dd className="type-mono text-secondary-container">{teams.length}</dd>
            </div>
            <div className="h-8 w-px bg-inverse-primary/25" aria-hidden />
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">Team admin of</dt>
              <dd className="type-mono">{adminCount}</dd>
            </div>
            <div className="h-8 w-px bg-inverse-primary/25" aria-hidden />
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">Squad limit</dt>
              <dd className="type-mono">Unlimited</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <TeamSectionCard
            title="Create a new team"
            icon={CirclePlus}
            description="Add as many players as you like afterwards. Only the Team Admin can edit the team profile or the squad."
            badge={<span className="badge border border-outline-variant bg-surface-container-lowest text-primary">You become Team Admin</span>}
            action={
              <Button
                type="button"
                variant={formOpen ? "outline" : "default"}
                aria-expanded={formOpen}
                aria-controls="create-team-form"
                onClick={() => setFormOpen((open) => !open)}
              >
                {formOpen ? <X aria-hidden /> : <UserPlus aria-hidden />}
                {formOpen ? "Close" : "New team"}
              </Button>
            }
          >
            <div id="create-team-form" hidden={!formOpen}>
              <CreateTeamForm />
            </div>
          </TeamSectionCard>

          <TeamSectionCard
            title="My teams"
            icon={Shield}
            description="Open a team to manage its squad (Team Admin) or update your own roles (player)."
            badge={<CountBadge>{pluralise(teams.length, "team")}</CountBadge>}
          >
            {teams.length > 0 ? (
              <div className="grid grid-cols-1 gap-gutter-lg p-gutter-lg md:grid-cols-2">
                {teams.map((team) => (
                  <TeamCard key={team.id} team={team} currentUserId={currentUserId} />
                ))}
              </div>
            ) : (
              <p className="p-gutter-xl text-center type-body text-on-surface-variant">
                You aren&apos;t in any teams yet. Create one above to get started.
              </p>
            )}
          </TeamSectionCard>
        </div>
      </div>
    </>
  );
}
