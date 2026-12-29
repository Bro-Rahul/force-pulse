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
import { MatchTimeEditor } from "@/features/tournaments/components/matches/MatchTimeEditor";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { getMatches, getTournament, getTournamentAccess, getTournamentTeams } from "@/features/tournaments/data";
import { firstStage } from "@/features/tournaments/services/fixtures.service";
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
  const { sport, format, totalTeams } = tournament.sportDetail;
  const stage = firstStage(format);
  const saved = matches?.filter((match) => match.stage === stage) ?? [];
  // The backend refuses new fixtures from the first match on, or once the league led to a knockout.
  const locked =
    saved.some(({ status }) => status === "LIVE" || status === "COMPLETED") ||
    (stage === "LEAGUE" && matches?.some((match) => match.stage === "KNOCKOUT"));
  const mayGenerate = access.canEdit && tournament.tournamentStatus !== "COMPLETED" && matches !== null && !locked;
  const mayScore =
    access.managed !== undefined &&
    sport === "FOOTBALL" &&
    tournament.tournamentStatus !== "COMPLETED";
  const mayPlan = access.canEdit && tournament.tournamentStatus !== "COMPLETED";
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
          slug={slug}
          replaces={saved.length > 0}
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
              <MatchCard
                match={match}
                scoreHref={mayScore && match.teamA && match.teamB ? ROUTES.matchScorer(slug, match.id) : undefined}
                watchHref={sport === "FOOTBALL" ? ROUTES.watchMatch(slug, match.id) : undefined}
                canGoLive={tournament.tournamentStatus === "LIVE"}
                timeEditor={
                  mayPlan &&
                  match.status === "SCHEDULED" && (
                    <MatchTimeEditor
                      matchId={match.id}
                      startTime={match.startTime}
                      firstDay={tournament.startDate?.slice(0, 10)}
                      lastDay={tournament.endDate?.slice(0, 10)}
                    />
                  )
                }
              />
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
