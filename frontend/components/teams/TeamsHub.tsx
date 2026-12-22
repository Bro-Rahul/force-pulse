"use client";

import { useState } from "react";
import { CirclePlus, Shield, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SPORT_LABELS } from "@/constants/tournaments";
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
  const groups = [...Object.entries(SPORT_LABELS), [null, "Sport not set"] as const]
    .map(([sport, label]) => ({ label, teams: teams.filter((team) => team.sport === sport) }))
    .filter((group) => group.teams.length > 0);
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
              Create a team for each sport, add your players, give them roles and enter tournaments.
            </p>
          </div>

          <dl className="flex shrink-0 flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container">
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">My teams</dt>
              <dd className="type-mono text-secondary-container">{teams.length}</dd>
            </div>
            <div className="h-8 w-px bg-inverse-primary/25" aria-hidden />
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">I own</dt>
              <dd className="type-mono">{adminCount}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <TeamSectionCard
            title="Create a new team"
            icon={CirclePlus}
            description="Each team plays one sport. You add players in the next step."
            badge={<span className="badge border border-outline-variant bg-surface-container-lowest text-primary">You become the owner</span>}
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
            description="Your teams, separated by sport."
            badge={<CountBadge>{pluralise(teams.length, "team")}</CountBadge>}
          >
            {teams.length > 0 ? (
              <div className="flex flex-col gap-gutter-lg p-gutter-lg">
                {groups.map(({ label, teams: group }) => (
                  <section key={label} aria-label={label} className="flex flex-col gap-gutter-md">
                    <h3 className="type-title-md text-on-surface">{label}</h3>
                    <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
                      {group.map((team) => (
                        <TeamCard key={team.id} team={team} currentUserId={currentUserId} />
                      ))}
                    </div>
                  </section>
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
