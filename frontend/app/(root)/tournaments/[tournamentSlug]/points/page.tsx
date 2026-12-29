import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartColumn } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { PointsTable } from "@/features/tournaments/components/points/PointsTable";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { getMatches, getTournament, getTournamentTeams } from "@/features/tournaments/data";
import { standings } from "@/features/tournaments/services/matches.service";

export const metadata: Metadata = { title: "Points table" };

type Props = Pick<PageProps<"/tournaments/[tournamentSlug]/points">, "params">;

async function Points({ params }: Props) {
  const { tournamentSlug: slug } = await params;
  const [teams, matches, tournament] = await Promise.all([
    getTournamentTeams(slug),
    getMatches(slug),
    getTournament(slug),
  ]);
  if (!teams || !matches) {
    return <TabMessage alert>We can&apos;t load the points table right now. Please try again shortly.</TabMessage>;
  }
  if (teams.length === 0) return <TabMessage>The table appears when teams have joined.</TabMessage>;
  // Knockout results don't earn points. A knockout tournament has no others, so its table counts them.
  const league = matches.filter(({ stage }) => stage === "LEAGUE");
  const counted = league.length > 0 ? league : matches;
  const { sport } = tournament.sportDetail;
  const football = sport === "FOOTBALL";
  const unscored = counted.filter(({ status, score }) => status === "COMPLETED" && !score).length;
  return (
    <>
      <PointsTable rows={standings(teams, counted, sport)} football={football} />
      {football && (
        <p className="border-t border-outline-variant px-gutter-lg py-gutter-md text-label-sm text-on-surface-variant">
          3 points for a win and 1 for a draw. Level teams go by goal difference, then goals scored.
          {unscored > 0 && ` Goals leave out finished matches without a score (${unscored}).`}
        </p>
      )}
    </>
  );
}

export default function PointsPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <SectionCard title="Points table" icon={ChartColumn} description="From completed matches">
        <Points params={params} />
      </SectionCard>
    </Suspense>
  );
}
