import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search, Trophy } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TabSkeleton } from "@/common/components/TabStates";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { pluralise } from "@/common/services/text.service";
import { TeamEntries } from "@/features/teams/components/tournaments/TeamEntries";
import { getTeamTournaments, getTeamAccess } from "@/features/teams/data";

export const metadata: Metadata = { title: "Tournaments" };

type Props = Pick<PageProps<"/teams/[teamSlug]/tournaments">, "params">;

async function Tournaments({ params }: Props) {
  const { team, isAdmin } = await getTeamAccess((await params).teamSlug);
  const tournaments = await getTeamTournaments(team.teamId);
  return (
    <SectionCard
      tinted
      title="Tournaments played"
      icon={Trophy}
      description={`Leagues and knockout tournaments ${team.teamName} has entered`}
      badge={<CountBadge>{pluralise(tournaments.length, "tournament")}</CountBadge>}
      action={
        <Link href={ROUTES.tournaments} className={buttonVariants({ variant: "outline" })}>
          <Search aria-hidden />
          Browse tournaments
        </Link>
      }
    >
      <TeamEntries tournaments={tournaments} isAdmin={isAdmin} />
    </SectionCard>
  );
}

export default function TournamentsPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Tournaments params={params} />
    </Suspense>
  );
}
