import type { Metadata } from "next";
import { Suspense } from "react";
import { KeyRound, Trophy, Users } from "lucide-react";
import { HeaderStats } from "@/common/components/HeaderStats";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { requireSessionUser } from "@/common/data";
import { pluralise } from "@/common/services/text.service";
import { TeamCodeForm } from "@/features/teams/components/join/TeamCodeForm";
import { MyTournamentTeamCard } from "@/features/tournaments/components/team/MyTournamentTeamCard";
import { getMyTournamentTeams } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Tournament teams · Force Pulse" };

function TeamStats({ teams, owned }: Record<"teams" | "owned", React.ReactNode>) {
  return (
    <HeaderStats
      stats={[
        { label: "Tournament teams", value: teams },
        { label: "Team admin of", value: owned },
      ]}
    />
  );
}

async function MyTeamStats() {
  const [user, teams] = await Promise.all([requireSessionUser(), getMyTournamentTeams()]);
  return (
    <TeamStats
      teams={teams?.length ?? "–"}
      owned={teams?.filter(({ entry }) => entry.adminId === user.id).length ?? "–"}
    />
  );
}

async function MyTournamentTeams() {
  const [user, teams] = await Promise.all([requireSessionUser(), getMyTournamentTeams()]);

  return (
    <SectionCard
      tinted
      title="2. My tournament teams"
      icon={Users}
      description="The teams you play for or run, in each tournament"
      badge={teams && <CountBadge>{pluralise(teams.length, "team")}</CountBadge>}
    >
      {!teams ? (
        <TabMessage alert>We can&apos;t load your tournament teams right now. Please try again shortly.</TabMessage>
      ) : teams.length === 0 ? (
        <TabMessage>
          You aren&apos;t in a tournament team yet. Join one with its entry code, or ask an organiser to add your team.
        </TabMessage>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-lg p-gutter-md sm:p-gutter-lg md:grid-cols-2">
          {teams.map(({ entry, tournament }) => (
            <li key={entry.id} className="grid min-w-0">
              <MyTournamentTeamCard entry={entry} tournament={tournament} currentUserId={user.id} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

/** The player's teams in tournaments. Each opens the "Tournament Team Management" screen. */
export default function TournamentTeamsPage() {
  return (
    <>
      <section
        aria-labelledby="tournament-teams-heading"
        className="border-b border-primary-container bg-primary text-on-primary"
      >
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
          <div className="flex flex-col gap-gutter-xs">
            <span className="badge badge-gold gap-1.5 self-start">
              <Trophy className="size-3.5" aria-hidden />
              Tournament teams
            </span>
            <h1 id="tournament-teams-heading" className="type-headline-lg text-on-primary">
              Your tournament teams
            </h1>
            <p className="max-w-prose type-body text-on-primary/80">
              See the squad, fixtures and record of every team you play for, and manage the ones you run.
            </p>
          </div>
          <Suspense fallback={<TeamStats teams="–" owned="–" />}>
            <MyTeamStats />
          </Suspense>
        </div>
      </section>
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <SectionCard
            tinted
            title="1. Join a tournament team"
            icon={KeyRound}
            description="Use the entry code your team admin shared with you"
          >
            <div className="p-gutter-lg">
              <TeamCodeForm
                action="/tournaments/join"
                label="Entry code"
                hint="You'll see the team and its tournament before you join."
              />
            </div>
          </SectionCard>
          <Suspense fallback={<TabSkeleton />}>
            <MyTournamentTeams />
          </Suspense>
        </div>
      </div>
    </>
  );
}
