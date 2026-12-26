"use client";

import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import {
  withNewMatch,
  withNewRound,
  type CustomRoundType,
  type FixtureTeamType,
} from "@/features/tournaments/services/fixtures.service";

const SLOTS = [0, 1] as const;

const controlClass =
  "h-10 w-full min-w-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-gutter-sm type-label text-on-surface transition-state focus:border-primary focus:outline-2 focus:outline-primary/20";

type CustomFixtureEditorProps = {
  teams: FixtureTeamType[];
  rounds: CustomRoundType[];
  onChange: (rounds: CustomRoundType[]) => void;
};

/** Where the organiser arranges their own rounds and matches. A team can only be picked once in each round. */
export function CustomFixtureEditor({ teams, rounds, onChange }: CustomFixtureEditorProps) {
  const inUse = new Set(rounds.flatMap(({ matches }) => matches.flatMap(({ teamIds }) => teamIds)));
  const unused = teams.filter(({ id }) => !inUse.has(id));

  const changeRound = (roundId: number, change: Partial<CustomRoundType>) =>
    onChange(rounds.map((round) => (round.id === roundId ? { ...round, ...change } : round)));

  return (
    <div className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md">
      <ul className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-2 lg:grid-cols-3">
        {rounds.map((round, roundIndex) => {
          const roundName = round.name.trim() || `Round ${roundIndex + 1}`;
          const picked = new Set(round.matches.flatMap(({ teamIds }) => teamIds));
          return (
            <li
              key={round.id}
              className="flex min-w-0 flex-col gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-md shadow-card"
            >
              <div className="flex items-center gap-gutter-sm">
                <input
                  aria-label={`Name of round ${roundIndex + 1}`}
                  value={round.name}
                  maxLength={100}
                  placeholder={`Round ${roundIndex + 1}`}
                  onChange={(event) => changeRound(round.id, { name: event.target.value })}
                  className={controlClass}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${roundName}`}
                  title={`Remove ${roundName}`}
                  onClick={() => onChange(rounds.filter(({ id }) => id !== round.id))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
              <ul className="flex flex-col gap-gutter-sm">
                {round.matches.map((match, matchIndex) => (
                  <li
                    key={match.id}
                    className="flex items-center gap-gutter-xs rounded-lg bg-surface-container-low p-gutter-sm"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
                      {SLOTS.map((slot) => (
                        <select
                          key={slot}
                          aria-label={`${roundName}, match ${matchIndex + 1}, team ${slot + 1}`}
                          value={match.teamIds[slot] ?? ""}
                          onChange={(event) => {
                            const teamId = Number(event.target.value) || null;
                            const [first, second] = match.teamIds;
                            changeRound(round.id, {
                              matches: round.matches.map((other) =>
                                other.id === match.id
                                  ? { ...other, teamIds: slot === 0 ? [teamId, second] : [first, teamId] }
                                  : other,
                              ),
                            });
                          }}
                          className={controlClass}
                        >
                          <option value="">To be decided</option>
                          {teams.map(({ id, name }) => (
                            <option key={id} value={id} disabled={picked.has(id) && match.teamIds[slot] !== id}>
                              {name}
                            </option>
                          ))}
                        </select>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove match ${matchIndex + 1} from ${roundName}`}
                      title="Remove match"
                      onClick={() =>
                        changeRound(round.id, { matches: round.matches.filter(({ id }) => id !== match.id) })
                      }
                    >
                      <X aria-hidden />
                    </Button>
                  </li>
                ))}
              </ul>
              <Button variant="outline" aria-label={`Add match to ${roundName}`} onClick={() => onChange(withNewMatch(rounds, round.id))}>
                <Plus aria-hidden />
                Add match
              </Button>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <Button variant="outline" onClick={() => onChange(withNewRound(rounds))}>
          <Plus aria-hidden />
          Add round
        </Button>
        <p className="min-w-0 text-label-sm wrap-break-word text-on-surface-variant">
          {unused.length > 0
            ? `Not in a match yet: ${unused.map(({ name }) => name).join(", ")}`
            : "Every team is in at least one match."}
        </p>
      </div>
    </div>
  );
}
