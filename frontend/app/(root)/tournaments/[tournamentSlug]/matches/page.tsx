import type { Metadata } from "next";
import { Suspense } from "react";
import { Pencil, Swords, Trash2 } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TeamLogo } from "@/common/components/TeamLogo";
import { ROUTES } from "@/common/constants/routes";
import { deleteMatchAction, updateMatchAction } from "@/features/tournaments/actions";
import { FixtureGenerator } from "@/features/tournaments/components/matches/FixtureGenerator";
import { FixtureNotice } from "@/features/tournaments/components/matches/FixtureNotice";
import { FixtureTeam } from "@/features/tournaments/components/matches/FixtureTeam";
import { MatchCard } from "@/features/tournaments/components/matches/MatchCard";
import { MatchFilter } from "@/features/tournaments/components/matches/MatchFilter";
import { MatchForm } from "@/features/tournaments/components/matches/MatchForm";
import { MatchTimeEditor } from "@/features/tournaments/components/matches/MatchTimeEditor";
import { RoundList } from "@/features/tournaments/components/matches/RoundList";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { getFixtures, getTournament, getTournamentAccess, getTournamentTeams } from "@/features/tournaments/data";
import { firstStage } from "@/features/tournaments/services/fixtures.service";
import { inViewingOrder, matchPhase } from "@/features/tournaments/services/matches.service";
import { matchFormValues, roundRules } from "@/features/tournaments/services/rounds.service";
import { isTournamentFinished } from "@/features/tournaments/services/tournaments.service";
import { paramIn } from "@/common/services/searchParams.service";

export const metadata: Metadata = { title: "Matches" };

type Props = PageProps<"/tournaments/[tournamentSlug]/matches">;

async function Matches({ params, searchParams }: Props) {
  const [{ tournamentSlug: slug }, query] = await Promise.all([params, searchParams]);
  const status = paramIn(query.status, ["live", "upcoming", "past"] as const);
  const [rounds, teams, tournament, access] = await Promise.all([
    getFixtures(slug),
    getTournamentTeams(slug),
    getTournament(slug),
    getTournamentAccess(slug),
  ]);
  const matches = rounds?.flatMap((round) => round.matches) ?? null;
  const { sport, format, totalTeams } = tournament.sportDetail;
  const rules = roundRules(rounds ?? [], format);
  const teamOptions = (teams ?? []).map(({ id, teamName }) => ({ value: String(id), label: teamName }));
  const firstDay = tournament.startDate?.slice(0, 10);
  const lastDay = tournament.endDate?.slice(0, 10);
  const stage = firstStage(format);
  const saved = matches?.filter((match) => match.stage === stage) ?? [];
  // The backend refuses new fixtures from the first match on, or once the league led to a knockout.
  const played = saved.some(({ status }) => status === "LIVE" || status === "COMPLETED");
  const hasKnockout = stage === "LEAGUE" && rounds?.some((round) => round.stage === "KNOCKOUT");
  const teamsNeeded = Math.max(totalTeams, 2);
  const finished = isTournamentFinished(tournament);
  const mayScore = access.managed !== undefined && sport === "FOOTBALL" && !finished;
  const mayPlan = access.canEdit && !finished;
  const shown = inViewingOrder(matches ?? []).filter((match) => !status || matchPhase(match) === status);

  return (
    <SectionCard
      title="Matches and fixtures"
      icon={Swords}
      description="Live now, coming up and past results"
      badge={matches && <CountBadge>{`${shown.length} ${shown.length === 1 ? "match" : "matches"}`}</CountBadge>}
      action={<MatchFilter path={ROUTES.tournamentDetail(slug, "matches")} status={status} />}
    >
      {mayPlan && rounds && teams && (played ? (
        <FixtureNotice>
          Matches have been played, so new fixtures can&apos;t replace these. You can still add to them below.
        </FixtureNotice>
      ) : hasKnockout ? (
        <FixtureNotice>The knockout has been created, so the league can&apos;t be generated again.</FixtureNotice>
      ) : teams.length < teamsNeeded ? (
        <FixtureNotice>
          You can generate the fixtures once all {teamsNeeded} teams are in. {teams.length} of {teamsNeeded} so far.
        </FixtureNotice>
      ) : (
        <FixtureGenerator
          slug={slug}
          replaces={rounds?.some((round) => round.stage === stage) ?? false}
          teams={teams.map((entry) => ({
            id: entry.id,
            name: entry.teamName,
            logo: <TeamLogo name={entry.teamName} logo={entry.teamBanner} size="sm" />,
            card: <FixtureTeam entry={entry} />,
          }))}
          format={format}
        />
      ))}
      {mayPlan && rounds && (
        <RoundList slug={slug} rounds={rounds} format={format} teams={teamOptions} firstDay={firstDay} lastDay={lastDay} />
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
                      firstDay={firstDay}
                      lastDay={lastDay}
                    />
                  )
                }
                editControls={
                  mayPlan && (
                    <>
                      {match.status === "SCHEDULED" && teams && (
                        <MatchForm
                          values={matchFormValues(match.stage, match, tournament.venue)}
                          teams={teamOptions}
                          decided={rules.decided(match)}
                          firstDay={firstDay}
                          lastDay={lastDay}
                          action={updateMatchAction.bind(null, match.id)}
                          success="Match saved"
                        >
                          <Pencil aria-hidden />
                          Edit
                        </MatchForm>
                      )}
                      {rules.canDeleteMatch(match) && (
                        <ConfirmActionButton
                          action={deleteMatchAction.bind(null, match.id)}
                          success="Match deleted"
                          label="Delete match"
                          size="icon-sm"
                          confirmText="Yes, delete"
                        >
                          <Trash2 aria-hidden />
                        </ConfirmActionButton>
                      )}
                    </>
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
