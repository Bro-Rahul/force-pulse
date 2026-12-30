"use client";

import { Info } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { matchTime } from "@/features/tournaments/services/matches.service";
import { matchFormat } from "@/features/tournaments/services/tournaments.service";
import { useLiveBoard } from "./LiveMatchProvider";

export function MatchInfo() {
  const { match, tournament } = useLiveBoard();
  const info = [
    ["Competition", tournament.name],
    ["Round", match.fixtureName],
    ["Venue", match.venue ?? tournament.venue ?? "To be decided"],
    ["Kick-off", matchTime(match.startTime)],
    ["Format", matchFormat(tournament.sportDetail)],
  ];

  return (
    <SectionCard tinted title="Match info" icon={Info}>
      <dl className="flex flex-col gap-gutter-sm p-gutter-md">
        {info.map(
          ([name, value]) =>
            value && (
              <div key={name} className="flex items-start justify-between gap-gutter-md text-label-sm">
                <dt className="shrink-0 text-on-surface-variant">{name}</dt>
                <dd className="min-w-0 text-right wrap-break-word text-on-surface">{value}</dd>
              </div>
            ),
        )}
      </dl>
    </SectionCard>
  );
}
