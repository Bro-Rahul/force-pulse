import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChartColumn, History, ListChecks, Volleyball } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { roleLabel } from "@/common/services/text.service";
import { EventForm, type ScorerTeam } from "@/features/tournaments/components/scorer/EventForm";
import { EventRowActions } from "@/features/tournaments/components/scorer/EventRowActions";
import { EventTable } from "@/features/tournaments/components/scorer/EventTable";
import { MatchFeed } from "@/features/tournaments/components/scorer/MatchFeed";
import { MatchTotals } from "@/features/tournaments/components/scorer/MatchTotals";
import { PeriodControls } from "@/features/tournaments/components/scorer/PeriodControls";
import { ScorerHeader } from "@/features/tournaments/components/scorer/ScorerHeader";
import { getMatchScoring } from "@/features/tournaments/data";
import {
  eventFormValues,
  eventRows,
  matchClock,
  nextSequenceNumber,
  timedPeriods,
} from "@/features/tournaments/services/footballScoring.service";
import { isTournamentFinished } from "@/features/tournaments/services/tournaments.service";

export const metadata: Metadata = { title: "Score match · Force Pulse" };

/** Per-request page with a dynamic slug, so it opts out of instant-navigation validation like the tournament's. */
export const instant = false;

type Props = PageProps<"/match-scorer/[tournamentSlug]/[matchId]">;

async function Scorer({ params, searchParams }: Props) {
  const [{ tournamentSlug: slug, matchId }, query] = await Promise.all([params, searchParams]);
  const { tournament, match, teams, events, canScore } = await getMatchScoring(slug, matchId);
  const { teamA, teamB, score, status } = match;
  if (!canScore || tournament.sportDetail.sport !== "FOOTBALL" || !teamA || !teamB) {
    redirect(ROUTES.tournamentDetail(slug));
  }
  // Nothing can be scored any more, so show what everyone else sees.
  if (isTournamentFinished(tournament)) redirect(ROUTES.watchMatch(slug, match.id));
  if (!events || !teams) {
    return <TabMessage alert>We can&apos;t load this match right now. Please try again shortly.</TabMessage>;
  }

  const clock = status === "LIVE" ? matchClock(score, events, tournament.sportDetail) : null;
  const entryOf = (id: number) => teams.filter((entry) => entry.id === id);
  const rows = eventRows(events, match, [...entryOf(teamA.id), ...entryOf(teamB.id)]);
  const toScorerTeam = ({ id, name }: { id: number; name: string }): ScorerTeam => ({
    id,
    name,
    players: entryOf(id).flatMap(({ players }) =>
      players.map(({ memberId, username, roleName }) => ({
        value: String(memberId),
        label: roleName ? `${username} (${roleLabel(roleName)})` : username,
      })),
    ),
  });

  const scorerTeams: [ScorerTeam, ScorerTeam] = [toScorerTeam(teamA), toScorerTeam(teamB)];
  const doneHref = ROUTES.matchScorer(slug, match.id);
  const edited =
    status === "LIVE"
      ? events.find(
          ({ sequenceNumber, eventType }) =>
            String(sequenceNumber) === query.edit && !eventType.startsWith("MATCH."),
        )
      : undefined;

  return (
    <>
      <ScorerHeader match={match} events={events} clock={clock} tournament={{ name: tournament.name, slug }} />
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-8">
            <PeriodControls
              match={match}
              events={events}
              tournamentLive={tournament.tournamentStatus === "LIVE"}
              lastEvent={rows[0]?.label}
            />
            {status === "LIVE" && score?.period && (
              <div id="event-form" className="scroll-mt-28">
                <SectionCard
                  tinted
                  title={edited ? "Edit event" : "Record an event"}
                  icon={Volleyball}
                  description={
                    edited
                      ? "The score updates for everyone when you save"
                      : "Choose the team, what happened, and the player involved"
                  }
                >
                  <EventForm
                    // A new period, or another event to edit, starts the form again.
                    key={edited ? `edit-${edited.id}` : score.period}
                    matchId={match.id}
                    teams={scorerTeams}
                    period={score.period}
                    periods={timedPeriods(events)}
                    sequenceNumber={edited?.sequenceNumber ?? nextSequenceNumber(events)}
                    clock={clock}
                    editing={edited && { values: eventFormValues(edited, scorerTeams), doneHref }}
                  />
                </SectionCard>
              </div>
            )}
            <SectionCard tinted title="Match events" icon={ListChecks} description="Everything recorded, latest first">
              <EventTable
                rows={rows}
                actions={
                  status === "LIVE"
                    ? ({ sequenceNumber, label, time, player }) => (
                        <EventRowActions
                          matchId={match.id}
                          sequenceNumber={sequenceNumber}
                          name={[label, time, player].filter(Boolean).join(", ")}
                          editHref={ROUTES.editMatchEvent(slug, match.id, sequenceNumber)}
                        />
                      )
                    : undefined
                }
              />
            </SectionCard>
          </div>
          <aside aria-label="Match summary" className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-4">
            <SectionCard tinted title="Live match feed" icon={History}>
              <MatchFeed rows={rows} />
            </SectionCard>
            <SectionCard tinted title="Match totals" icon={ChartColumn} description={`${teamA.name} · ${teamB.name}`}>
              <MatchTotals match={match} events={events} />
            </SectionCard>
          </aside>
        </div>
      </div>
    </>
  );
}

/** Stitch "Football Match Scorer". For those who manage the tournament; everyone else goes to its matches. */
export default function MatchScorerPage(props: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Scorer {...props} />
    </Suspense>
  );
}
