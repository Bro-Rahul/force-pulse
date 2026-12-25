import { CalendarDays } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TabMessage } from "@/common/components/TabStates";
import { cn } from "@/common/lib/utils";
import type { getEntryAccess } from "@/features/tournaments/data";
import { inViewingOrder, matchTime } from "@/features/tournaments/services/matches.service";
import { matchForTeam } from "@/features/tournaments/services/tournamentTeams.service";

type EntryFixturesProps = Pick<Awaited<ReturnType<typeof getEntryAccess>>, "tournament" | "entry" | "matches" | "record">;

/** The team's matches in this tournament, with its record. */
export function EntryFixtures({ tournament, entry, matches, record }: EntryFixturesProps) {
  return (
    <SectionCard
      tinted
      title="Fixtures and record"
      icon={CalendarDays}
      description={`This team's matches in ${tournament.name}`}
      badge={
        record && (
          <CountBadge>
            {record.won}W - {record.lost}L{record.drawn > 0 && ` - ${record.drawn}D`}
          </CountBadge>
        )
      }
    >
      {!matches ? (
        <TabMessage alert>We can&apos;t load the matches right now. Please try again shortly.</TabMessage>
      ) : matches.length === 0 ? (
        <TabMessage>No matches yet.</TabMessage>
      ) : (
        <ul className="divide-y divide-outline-variant">
          {inViewingOrder(matches).map((match) => {
            const { opponent, label, tone } = matchForTeam(match, entry.id);
            return (
              <li key={match.id} className="flex flex-col gap-1 px-gutter-lg py-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h3 className="min-w-0 type-title-md wrap-break-word text-on-surface">vs {opponent.name}</h3>
                  <span className={cn("badge", tone)}>{label}</span>
                </div>
                <p className="text-label-sm tabular-nums text-on-surface-variant">
                  {[match.fixtureName, match.venue, matchTime(match.startTime)].filter(Boolean).join(" · ")}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
