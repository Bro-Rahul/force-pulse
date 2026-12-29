import { Ban, CalendarClock, Flag, Play, RotateCcw, Square, Timer, Undo2 } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import { SectionCard } from "@/common/components/SectionCard";
import {
  changePeriodAction,
  deleteEventAction,
  kickOffAction,
  setMatchStatusAction,
} from "@/features/tournaments/actions";
import { PERIOD_LABELS } from "@/features/tournaments/constants/football";
import { nextSequenceNumber, nextSteps } from "@/features/tournaments/services/footballScoring.service";
import type { MatchEventType, MatchType } from "@/features/tournaments/types/MatchApiTypes";
import { ScoreActionButton } from "./ScoreActionButton";

type PeriodControlsProps = {
  match: MatchType;
  events: MatchEventType[];
  /** Matches can only start once their tournament is live. */
  tournamentLive: boolean;
  /** What Undo takes back, e.g. "Yellow card". */
  lastEvent?: string;
};

/** Whistle controls. Only what can happen next is shown, as the backend refuses the rest. */
export function PeriodControls({ match, events, tournamentLive, lastEvent }: PeriodControlsProps) {
  const { id, status, score } = match;
  const next = nextSequenceNumber(events);
  const { end, starts, canFinish, needsWinner } = nextSteps(match);
  const live = status === "LIVE";
  const kickedOff = !!score?.period;
  const last = events.at(-1);

  return (
    <SectionCard
      tinted
      title="Clock and periods"
      icon={Timer}
      description="Each period's clock starts when you start it"
      action={
        last &&
        (live || status === "CANCELLED") && (
          <ConfirmActionButton
            key={last.id}
            variant="outline"
            confirmText={`Undo “${lastEvent}”`}
            action={deleteEventAction.bind(null, id, last.sequenceNumber)}
            success="Last event undone."
          >
            <Undo2 aria-hidden />
            Undo last event
          </ConfirmActionButton>
        )
      }
    >
      <div className="flex flex-col gap-gutter-md p-gutter-lg">
        {needsWinner && live && (
          <p className="type-body text-on-surface-variant">
            The score is level, and a knockout match needs a winner. Play extra time or a shootout.
          </p>
        )}
        {status === "SCHEDULED" && (
          <p className="type-body text-on-surface-variant">
            {tournamentLive
              ? "Kick off makes this match live for everyone and starts the clock."
              : "The tournament isn't live yet. Its admin has to press “Make it live” on the tournament page before you can kick off."}
          </p>
        )}
        {live && !kickedOff && (
          <p className="type-body text-on-surface-variant">
            This match is live. Press Kick off when play begins, and the clock starts.
          </p>
        )}
        {status === "COMPLETED" && (
          <p className="type-body text-on-surface-variant">
            This match has finished. Open it again to add, edit or delete events, then end it to update the result.
          </p>
        )}
        {status === "CANCELLED" && (
          <p className="type-body text-on-surface-variant">
            {last ? "This match was abandoned. Undo its events to schedule it again." : "This match was cancelled."}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {((status === "SCHEDULED" && tournamentLive) || (live && !kickedOff)) && (
            <ScoreActionButton action={kickOffAction.bind(null, id, live, next)} success="Kicked off.">
              <Play aria-hidden />
              Kick off
            </ScoreActionButton>
          )}
          {live && end && (
            <ScoreActionButton
              action={changePeriodAction.bind(null, id, "ENDED", end, next)}
              success={`${PERIOD_LABELS[end]} ended.`}
            >
              <Square aria-hidden />
              End {PERIOD_LABELS[end].toLowerCase()}
            </ScoreActionButton>
          )}
          {live &&
            starts.map((period) => (
              <ScoreActionButton
                key={period}
                action={changePeriodAction.bind(null, id, "STARTED", period, next)}
                success={`${PERIOD_LABELS[period]} started.`}
              >
                <Play aria-hidden />
                Start {PERIOD_LABELS[period].toLowerCase()}
              </ScoreActionButton>
            ))}
          {live && canFinish && (
            <ConfirmActionButton
              variant="secondary"
              confirmText="Yes, end the match"
              action={setMatchStatusAction.bind(null, id, "COMPLETED")}
              success="Match finished."
            >
              <Flag aria-hidden />
              End match (full time)
            </ConfirmActionButton>
          )}
          {status === "COMPLETED" && (
            <ConfirmActionButton
              variant="outline"
              confirmText="Yes, open it again"
              action={setMatchStatusAction.bind(null, id, "LIVE")}
              success="The match is live again."
            >
              <RotateCcw aria-hidden />
              Open again
            </ConfirmActionButton>
          )}
          {(status === "CANCELLED" || live) && !last && (
            <ScoreActionButton
              variant="outline"
              action={setMatchStatusAction.bind(null, id, "SCHEDULED")}
              success="The match is scheduled again."
            >
              <CalendarClock aria-hidden />
              Back to scheduled
            </ScoreActionButton>
          )}
          {live && (
            <ConfirmActionButton
              className="sm:ml-auto"
              confirmText="Yes, abandon it"
              action={setMatchStatusAction.bind(null, id, "CANCELLED")}
              success="Match abandoned."
            >
              <Ban aria-hidden />
              Abandon match
            </ConfirmActionButton>
          )}
        </div>
      </div>
    </SectionCard>
  );
}
