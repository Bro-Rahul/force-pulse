import type { Metadata } from "next";
import { Suspense } from "react";
import { Users } from "lucide-react";
import { requireSessionUser } from "@/common/data";
import { TeamActionCard, TeamActionSkeleton } from "@/features/teams/components/hub/TeamActionCard";
import { MyTeams, MyTeamsSkeleton } from "@/features/teams/components/hub/MyTeams";
import { getMyTeams } from "@/features/teams/data";

export const metadata: Metadata = {
  title: "My teams · Force Pulse",
};

type TeamStatsProps = Record<"teams" | "owned", React.ReactNode>;

function TeamStats({ teams, owned }: TeamStatsProps) {
  return (
    <dl className="flex shrink-0 flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container">
      <div className="flex flex-col">
        <dt className="text-label-sm text-on-primary-container/80">My teams</dt>
        <dd className="type-mono text-secondary-container">{teams}</dd>
      </div>
      <div className="h-8 w-px bg-inverse-primary/25" aria-hidden />
      <div className="flex flex-col">
        <dt className="text-label-sm text-on-primary-container/80">Team admin of</dt>
        <dd className="type-mono">{owned}</dd>
      </div>
      <div className="hidden h-8 w-px sm:block bg-inverse-primary/25" aria-hidden />
      <div className="flex flex-col">
        <dt className="text-label-sm text-on-primary-container/80">Squad limit</dt>
        <dd className="type-mono">Unlimited</dd>
      </div>
    </dl>
  );
}

async function MyTeamStats() {
  const [user, teams] = await Promise.all([requireSessionUser(), getMyTeams()]);
  return <TeamStats teams={teams.length} owned={teams.filter((team) => team.teamAdminId === user.id).length} />;
}

/** Stitch "Teams Management". Only what reads the session or the URL waits; the rest is prerendered. */
export default function TeamsPage({ searchParams }: PageProps<"/teams">) {
  return (
    <>
      <section aria-labelledby="teams-hub-heading" className="border-b border-primary-container bg-primary text-on-primary">
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
          <div className="flex flex-col gap-gutter-xs">
            <span className="badge badge-gold gap-1.5 self-start">
              <Users className="size-3.5" aria-hidden />
              Teams management
            </span>
            <h1 id="teams-hub-heading" className="type-headline-lg text-on-primary">
              Teams management &amp; squads
            </h1>
            <p className="max-w-prose type-body text-on-primary/80">
              Create a team, join an existing squad with a unique team code, view team members, and invite players by email.
            </p>
          </div>
          <Suspense fallback={<TeamStats teams="–" owned="–" />}>
            <MyTeamStats />
          </Suspense>
        </div>
      </section>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <Suspense fallback={<TeamActionSkeleton />}>
            <TeamActionCard searchParams={searchParams} />
          </Suspense>
          <Suspense fallback={<MyTeamsSkeleton />}>
            <MyTeams />
          </Suspense>
        </div>
      </div>
    </>
  );
}
