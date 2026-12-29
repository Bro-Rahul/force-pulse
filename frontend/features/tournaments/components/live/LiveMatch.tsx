"use client";

import { ChartColumn, History, ListChecks } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";
import { EventTable } from "@/features/tournaments/components/scorer/EventTable";
import { MatchFeed } from "@/features/tournaments/components/scorer/MatchFeed";
import { MatchTotals } from "@/features/tournaments/components/scorer/MatchTotals";
import { ScorerHeader } from "@/features/tournaments/components/scorer/ScorerHeader";
import { useLiveMatch } from "@/features/tournaments/hooks/useLiveMatch";
import { eventRows, matchClock } from "@/features/tournaments/services/footballScoring.service";
import type { LiveMatchType } from "@/features/tournaments/services/liveMatch.service";
import { TO_BE_DECIDED } from "@/features/tournaments/services/matches.service";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";

type LiveMatchProps = {
  /** What the page was rendered with. */
  initial: LiveMatchType;
  tournament: { name: string; slug: string; sportDetail: SportDetailType };
  /** Both teams' players, for their names. */
  entries: Pick<TournamentEntryType, "players">[];
};

const CONNECTION = {
  connecting: { label: "Connecting…", tone: "badge-gold" },
  open: { label: "Updates live", tone: "badge-success" },
  gone: { label: "No longer available", tone: "badge-error" },
};

/** What everyone sees of a match: the scorer's scoreboard and events, without the controls. */
export function LiveMatch({ initial, tournament, entries }: LiveMatchProps) {
  const { match, events, connection } = useLiveMatch(initial.match.id, initial);
  const { teamA, teamB, score, status } = match;
  const clock = status === "LIVE" ? matchClock(score, events, tournament.sportDetail) : null;
  const rows = eventRows(events, match, entries);
  const [latest] = rows;

  return (
    <>
      <ScorerHeader watching match={match} events={events} clock={clock} tournament={tournament} />
      <p role="status" className="sr-only">
        {latest &&
          [latest.time, latest.label, latest.player, latest.team, `${score?.teamA.goals ?? 0} – ${score?.teamB.goals ?? 0}`]
            .filter(Boolean)
            .join(", ")}
      </p>
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <SectionCard
              tinted
              title="Live match feed"
              icon={History}
              description="The latest first"
              action={<span className={`badge ${CONNECTION[connection].tone}`}>{CONNECTION[connection].label}</span>}
            >
              <MatchFeed rows={rows} />
            </SectionCard>
          </div>
          <aside aria-label="Match summary" className="min-w-0 lg:col-span-4">
            <SectionCard
              tinted
              title="Match totals"
              icon={ChartColumn}
              description={`${teamA?.name ?? TO_BE_DECIDED} · ${teamB?.name ?? TO_BE_DECIDED}`}
            >
              <MatchTotals match={match} events={events} />
            </SectionCard>
          </aside>
          <div className="min-w-0 lg:col-span-12">
            <SectionCard tinted title="Match events" icon={ListChecks} description="Every goal, card and substitution">
              <EventTable rows={rows} />
            </SectionCard>
          </div>
        </div>
      </div>
    </>
  );
}
