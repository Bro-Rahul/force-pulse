"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { Button, buttonVariants } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import type { SelectOption } from "@/common/types/FormTypes";
import { editEventAction, recordEventAction } from "@/features/tournaments/actions";
import {
  EVENT_CATEGORIES,
  EVENT_TYPES,
  GOAL_TECHNIQUES,
  PERIOD_LABELS,
  RED_REASONS,
  SCORING_METHODS,
  YELLOW_REASONS,
  type EventTypeKey,
} from "@/features/tournaments/constants/football";
import { useNow } from "@/features/tournaments/hooks/useNow";
import { minuteText, readClock, type ClockType } from "@/features/tournaments/services/footballScoring.service";
import type { FootballPeriodType } from "@/features/tournaments/types/MatchApiTypes";
import { matchEventValidator, type MatchEventValidatorType } from "@/features/tournaments/validators/matchEventValidators";

type EventFormProps = {
  matchId: number;
  /** Both teams with their line-ups. */
  teams: [ScorerTeam, ScorerTeam];
  /** The one being played, or the last one. */
  period: FootballPeriodType;
  /** The ones an event can be in, for something that was missed earlier. */
  periods: FootballPeriodType[];
  /** The edited event's own, or the next one. */
  sequenceNumber: number;
  /** Null in a break or the shootout. */
  clock: ClockType | null;
  /** For correcting an event instead of adding one: its values, and the page to go back to. */
  editing?: { values: MatchEventValidatorType; doneHref: string };
};

export type ScorerTeam = { id: number; name: string; players: SelectOption[] };

const optionsOf = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const PLAYER_LABELS: Record<EventTypeKey, string> = {
  GOAL: "Scored by",
  OWN_GOAL: "Own goal by",
  YELLOW_CARD: "Player booked",
  RED_CARD: "Player sent off",
  SUBSTITUTION: "Coming off",
  KICK_SCORED: "Penalty taker",
  KICK_MISSED: "Penalty taker",
};

const startValues = (type: EventTypeKey, teamId: number, period: FootballPeriodType): MatchEventValidatorType => ({
  type,
  teamId,
  playerId: "",
  relatedPlayerId: "",
  scoringMethod: "NORMAL",
  goalTechnique: "RIGHT_FOOT",
  reason: "",
  period,
  minute: "",
  additionalMinute: "",
});

/** Records or corrects a goal, card, substitution or shootout kick. A new one without a minute gets the clock's. */
export function EventForm({ matchId, teams, period, periods, sequenceNumber, clock, editing }: EventFormProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const now = useNow();
  const shootout = (editing?.values.period ?? period) === "PENALTY_SHOOTOUT";
  const form = useForm<MatchEventValidatorType>({
    resolver: zodResolver(matchEventValidator),
    defaultValues: editing?.values ?? startValues(shootout ? "KICK_SCORED" : "GOAL", teams[0].id, period),
  });
  const { control } = form;
  const [type, teamId, eventPeriod] = useWatch({ control, name: ["type", "teamId", "period"] });
  const { category, hint } = EVENT_TYPES[type];
  const team = teams.find(({ id }) => id === teamId) ?? teams[0];
  const opponent = teams.find(({ id }) => id !== team.id) ?? teams[1];
  const reading = clock && !editing && eventPeriod === period && now !== null ? readClock(clock, now) : null;
  const isCard = category === "cards";
  const isGoal = type === "GOAL";
  const isSub = type === "SUBSTITUTION";
  const players = isCard || isSub ? team.players : [...team.players, { value: "none", label: "I don't know" }];

  /** Changes what happened or the team. The players and details no longer fit then, but the time does. */
  function switchTo(nextType: EventTypeKey, nextTeam: number) {
    const { period: samePeriod, minute, additionalMinute } = form.getValues();
    form.reset({ ...startValues(nextType, nextTeam, samePeriod), minute, additionalMinute });
  }

  function onSubmit(values: MatchEventValidatorType) {
    const timed = { ...values };
    if (!shootout && values.minute === "") {
      if (!reading) {
        form.setError("minute", { message: "Enter the minute" });
        return;
      }
      timed.minute = String(reading.minute);
      timed.additionalMinute = String(reading.additionalMinute);
    }
    const save = editing ? editEventAction : recordEventAction;
    run(() => save(matchId, timed, { sequenceNumber, opponentId: opponent.id }), {
      success: `${EVENT_TYPES[type].label} saved.`,
      onSuccess: () => {
        if (editing) router.replace(editing.doneHref, { scroll: false });
        // In a shootout, the other team kicks next.
        else form.reset(startValues(type, shootout ? opponent.id : team.id, period));
      },
      onFailure: ({ errors }) => {
        showServerErrors(form, errors);
        router.refresh();
      },
    });
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} aria-busy={pending}>
      <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant bg-surface-container-low px-gutter-lg pt-gutter-md">
        <div role="group" aria-label="Kind of event" className="flex flex-wrap gap-gutter-sm">
          {(shootout ? [{ category: "shootout", label: "Penalties", first: "KICK_SCORED" } as const] : EVENT_CATEGORIES).map(
            (tab) => (
              <button
                key={tab.category}
                type="button"
                aria-pressed={tab.category === category}
                onClick={() => tab.category !== category && switchTo(tab.first, team.id)}
                className="border-b-2 border-transparent px-gutter-sm py-gutter-sm type-label text-on-surface-variant transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:text-primary"
              >
                {tab.label}
              </button>
            ),
          )}
        </div>
        <div
          role="group"
          aria-label="Team"
          className="mb-gutter-md flex max-w-full gap-1 rounded-lg border border-outline-variant bg-surface-container-lowest p-1"
        >
          {teams.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === team.id}
              onClick={() => id !== team.id && switchTo(type, id)}
              className="min-w-0 rounded-md px-3 py-1.5 type-label wrap-break-word text-on-surface-variant transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-gutter-md p-gutter-lg">
        {!isSub && (
          <div role="group" aria-label="What happened?" className="flex flex-wrap gap-gutter-sm">
            {(Object.keys(EVENT_TYPES) as EventTypeKey[])
              .filter((key) => EVENT_TYPES[key].category === category)
              .map((key) => (
                <button
                  key={key}
                  type="button"
                  className="chip"
                  aria-pressed={key === type}
                  onClick={() => key !== type && switchTo(key, team.id)}
                >
                  {EVENT_TYPES[key].label}
                </button>
              ))}
          </div>
        )}

        {team.players.length === 0 && (
          <p role="alert" className="type-body text-on-surface-variant">
            {team.name} has no players in its squad yet.
          </p>
        )}
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
          <Controller
            control={control}
            name="playerId"
            render={({ field, fieldState }) => (
              <SelectField
                {...field}
                label={PLAYER_LABELS[type]}
                required
                placeholder="Choose a player"
                options={players}
                error={fieldState.error?.message}
              />
            )}
          />
          {(isGoal || isSub) && (
            <Controller
              control={control}
              name="relatedPlayerId"
              render={({ field, fieldState }) => (
                <SelectField
                  {...field}
                  label={isSub ? "Coming on" : "Assisted by (optional)"}
                  required={isSub}
                  placeholder={isSub ? "Choose a player" : "No assist"}
                  options={isSub ? team.players : [...team.players, { value: "none", label: "No assist" }]}
                  error={fieldState.error?.message}
                />
              )}
            />
          )}
          {isCard && (
            <Controller
              control={control}
              name="reason"
              render={({ field, fieldState }) => (
                <SelectField
                  {...field}
                  label="Reason (optional)"
                  placeholder="Choose a reason"
                  options={optionsOf(type === "RED_CARD" ? RED_REASONS : YELLOW_REASONS)}
                  error={fieldState.error?.message}
                />
              )}
            />
          )}
        </div>

        {!shootout && (
          <div className="grid grid-cols-2 items-start gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md md:grid-cols-4">
            {periods.length > 1 && (
              <div className="col-span-2 md:col-span-4">
                <Controller
                  control={control}
                  name="period"
                  render={({ field, fieldState }) => (
                    <SelectField
                      {...field}
                      label="Period"
                      placeholder="Choose"
                      options={periods.map((value) => ({ value, label: PERIOD_LABELS[value] }))}
                      error={fieldState.error?.message}
                    />
                  )}
                />
              </div>
            )}
            <Controller
              control={control}
              name="minute"
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Minute"
                  mono
                  inputMode="numeric"
                  autoComplete="off"
                  required={!reading}
                  placeholder={reading ? String(reading.minute) : ""}
                  hint={reading ? `Empty: ${minuteText(reading.minute, reading.additionalMinute)} now` : undefined}
                  error={fieldState.error?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="additionalMinute"
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Added time (+)"
                  mono
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  error={fieldState.error?.message}
                />
              )}
            />
            {isGoal && (
              <>
                <Controller
                  control={control}
                  name="scoringMethod"
                  render={({ field, fieldState }) => (
                    <SelectField
                      {...field}
                      label="How was it scored?"
                      placeholder="Choose"
                      options={optionsOf(SCORING_METHODS)}
                      error={fieldState.error?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="goalTechnique"
                  render={({ field, fieldState }) => (
                    <SelectField
                      {...field}
                      label="Finish"
                      placeholder="Choose"
                      options={optionsOf(GOAL_TECHNIQUES)}
                      error={fieldState.error?.message}
                    />
                  )}
                />
              </>
            )}
            {type === "OWN_GOAL" && (
              <p className="col-span-2 self-center type-body text-on-surface-variant">
                The goal counts for <strong className="text-primary">{opponent.name}</strong>.
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="text-label-sm text-on-surface-variant">{hint}</p>
          <div className="flex flex-wrap gap-gutter-sm">
            {editing && (
              <Link href={editing.doneHref} scroll={false} className={buttonVariants({ variant: "outline", size: "lg" })}>
                Cancel
              </Link>
            )}
            <Button type="submit" size="lg" disabled={pending}>
              <CircleCheck aria-hidden />
              {pending ? "Saving…" : editing ? "Save changes" : "Save event"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
