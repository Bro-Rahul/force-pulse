import type { Metadata } from "next";
import { Suspense } from "react";
import { Users } from "lucide-react";
import { HeaderStats } from "@/common/components/HeaderStats";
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
    <HeaderStats
      stats={[
        { label: "My teams", value: teams },
        { label: "Team admin of", value: owned },
        { label: "Squad limit", value: "Unlimited" },
      ]}
    />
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
