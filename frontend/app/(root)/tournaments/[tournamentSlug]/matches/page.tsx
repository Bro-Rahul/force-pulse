import type { Metadata } from "next";
import { Suspense } from "react";
import { Swords } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TeamLogo } from "@/common/components/TeamLogo";
import { ROUTES } from "@/common/constants/routes";
import { FixtureGenerator } from "@/features/tournaments/components/matches/FixtureGenerator";
import { FixtureTeam } from "@/features/tournaments/components/matches/FixtureTeam";
import { MatchCard } from "@/features/tournaments/components/matches/MatchCard";
import { MatchFilter } from "@/features/tournaments/components/matches/MatchFilter";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { getMatches, getTournament, getTournamentAccess, getTournamentTeams } from "@/features/tournaments/data";
import { inViewingOrder, matchPhase } from "@/features/tournaments/services/matches.service";
import { paramIn } from "@/common/services/searchParams.service";

export const metadata: Metadata = { title: "Matches" };

type Props = PageProps<"/tournaments/[tournamentSlug]/matches">;

async function Matches({ params, searchParams }: Props) {
  const [{ tournamentSlug: slug }, query] = await Promise.all([params, searchParams]);
  const status = paramIn(query.status, ["live", "upcoming", "past"] as const);
  const [matches, teams, tournament, access] = await Promise.all([
    getMatches(slug),
    getTournamentTeams(slug),
    getTournament(slug),
    getTournamentAccess(slug),
  ]);
  const { format, totalTeams } = tournament.sportDetail;
  const mayGenerate = access.canEdit && tournament.tournamentStatus !== "COMPLETED";
  const shown = inViewingOrder(matches ?? []).filter((match) => !status || matchPhase(match) === status);

  return (
    <SectionCard
      title="Matches and fixtures"
      icon={Swords}
      description="Live now, coming up and past results"
      badge={matches && <CountBadge>{`${shown.length} ${shown.length === 1 ? "match" : "matches"}`}</CountBadge>}
      action={<MatchFilter path={ROUTES.tournamentDetail(slug, "matches")} status={status} />}
    >
      {mayGenerate && teams && teams.length >= Math.max(totalTeams, 2) && (
        <FixtureGenerator
          teams={teams.map((entry) => ({
            id: entry.id,
            name: entry.teamName,
            logo: <TeamLogo name={entry.teamName} logo={entry.teamBanner} size="sm" />,
            card: <FixtureTeam entry={entry} />,
          }))}
          format={format}
        />
      )}
      {!matches ? (
        <TabMessage alert>We can&apos;t load the matches right now. Please try again shortly.</TabMessage>
      ) : shown.length === 0 ? (
        <TabMessage>{status ? `No ${status} matches.` : "No matches have been added yet."}</TabMessage>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-lg p-gutter-lg md:grid-cols-2">
          {shown.map((match) => (
            <li key={match.id} className="grid min-w-0">
              <MatchCard match={match} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export default function MatchesPage(props: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Matches {...props} />
    </Suspense>
  );
}
