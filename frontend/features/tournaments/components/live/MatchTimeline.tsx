"use client";

import { ArrowLeftRight, CircleX, Timer, Volleyball } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabMessage } from "@/common/components/TabStates";
import { cn } from "@/common/lib/utils";
import type { EventRowType } from "@/features/tournaments/services/footballScoring.service";
import { SIDE_LABELS, timelineText, timelineTime } from "@/features/tournaments/services/liveBoard.service";
import { useLiveBoard } from "./LiveMatchProvider";

function EventIcon({ eventType, tone }: EventRowType) {
  const icon = "size-5 shrink-0";
  switch (eventType) {
    case "FOOTBALL.YELLOW_CARD":
      return <span className="mx-1 h-4 w-3 shrink-0 rounded-sm bg-secondary-container" aria-hidden />;
    case "FOOTBALL.RED_CARD":
      return <span className="mx-1 h-4 w-3 shrink-0 rounded-sm bg-error" aria-hidden />;
    case "FOOTBALL.SUBSTITUTION":
      return <ArrowLeftRight className={cn(icon, "text-primary")} aria-hidden />;
    case "MATCH.SEGMENT_STARTED":
    case "MATCH.SEGMENT_ENDED":
      return <Timer className={cn(icon, "text-on-surface-variant")} aria-hidden />;
    default:
      return tone === "badge-error" ? (
        <CircleX className={cn(icon, "text-error")} aria-hidden />
      ) : (
        <Volleyball className={cn(icon, "text-success")} aria-hidden />
      );
  }
}

/** Every event of the match, latest first. */
export function MatchTimeline() {
  const { rows } = useLiveBoard();

  return (
    <SectionCard
      tinted
      title="Goals, cards and substitutions"
      icon={Volleyball}
      action={<span className="text-label-sm text-on-surface-variant">Latest first</span>}
    >
      {rows.length === 0 ? (
        <TabMessage>Goals, cards and substitutions appear here.</TabMessage>
      ) : (
        <ul className="divide-y divide-outline-variant">
          {rows.map((row) => {
            const { title, text } = timelineText(row);
            const goal = row.eventType === "FOOTBALL.GOAL";
            return (
              <li
                key={row.id}
                className={cn(
                  "flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-md sm:px-gutter-lg",
                  goal && "bg-surface-container-low/60",
                )}
              >
                <div className="flex min-w-0 items-center gap-gutter-sm sm:gap-gutter-md">
                  <span className="w-12 shrink-0 type-mono text-primary">{timelineTime(row)}</span>
                  <EventIcon {...row} />
                  <div className="min-w-0">
                    <p className="type-title-md wrap-break-word text-on-surface">{title}</p>
                    {text && <p className="text-label-sm wrap-break-word text-on-surface-variant">{text}</p>}
                  </div>
                </div>
                {row.side && (
                  <span
                    className={cn(
                      "badge shrink-0",
                      goal ? "badge-success" : "bg-surface-container-low text-on-surface-variant",
                    )}
                  >
                    {SIDE_LABELS[row.side]}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
