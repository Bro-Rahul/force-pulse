import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartColumn } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { PointsTable } from "@/features/tournaments/components/points/PointsTable";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { getMatches, getTournamentTeams } from "@/features/tournaments/data";
import { standings } from "@/features/tournaments/services/matches.service";

export const metadata: Metadata = { title: "Points table" };

type Props = Pick<PageProps<"/tournaments/[tournamentSlug]/points">, "params">;

async function Points({ params }: Props) {
  const { tournamentSlug: slug } = await params;
  const [teams, matches] = await Promise.all([getTournamentTeams(slug), getMatches(slug)]);
  if (!teams || !matches) {
    return <TabMessage alert>We can&apos;t load the points table right now. Please try again shortly.</TabMessage>;
  }
  if (teams.length === 0) return <TabMessage>The table appears when teams have joined.</TabMessage>;
  return <PointsTable rows={standings(teams, matches)} />;
}

export default function PointsPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <SectionCard title="Points table" icon={ChartColumn} description="From completed matches, with the most wins first">
        <Points params={params} />
      </SectionCard>
    </Suspense>
  );
}
