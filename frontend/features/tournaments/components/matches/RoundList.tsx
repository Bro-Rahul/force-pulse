import { ListPlus, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import type { SelectOption } from "@/common/types/FormTypes";
import {
  addMatchAction,
  addRoundAction,
  deleteRoundAction,
  renameRoundAction,
} from "@/features/tournaments/actions";
import { matchFormValues, roundRules, STAGE_LABELS } from "@/features/tournaments/services/rounds.service";
import type { FixtureType } from "@/features/tournaments/types/MatchApiTypes";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";
import { MatchForm } from "./MatchForm";
import { RoundNameForm } from "./RoundNameForm";

type RoundListProps = {
  slug: string;
  rounds: FixtureType[];
  format: SportDetailType["format"];
  teams: SelectOption[];
  /** The tournament's first and last day, e.g. "2027-01-15". */
  firstDay?: string;
  lastDay?: string;
};

/** For editors: adds, renames and deletes single rounds, and adds matches to them. */
export function RoundList({ slug, rounds, format, teams, firstDay, lastDay }: RoundListProps) {
  const { newStages, canAddMatch, canDelete } = roundRules(rounds, format);

  return (
    <div className="flex flex-col gap-gutter-md border-b border-outline-variant p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="min-w-0">
          <h3 className="type-title-md text-on-surface">Rounds</h3>
          <p className="text-label-sm text-on-surface-variant">Add one round or match at a time, without redrawing the rest.</p>
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-gutter-sm has-[form]:w-full">
          {newStages.map((stage) => (
            <RoundNameForm key={stage} action={addRoundAction.bind(null, slug, stage)} success="Round added">
              <ListPlus aria-hidden />
              {format === "LEAGUE_PLUS_KNOCKOUT" ? `Add ${STAGE_LABELS[stage].toLowerCase()} round` : "Add round"}
            </RoundNameForm>
          ))}
        </div>
      </div>
      {rounds.length > 0 && (
        <ul className="divide-y divide-outline-variant rounded-xl border border-outline-variant bg-surface-container-low">
          {rounds.map((round) => (
            <li key={round.id} className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm">
              <div className="min-w-0">
                <h4 className="type-label wrap-break-word text-on-surface">{round.name}</h4>
                <p className="text-label-sm tabular-nums text-on-surface-variant">
                  {STAGE_LABELS[round.stage]} · {round.matches.length} {round.matches.length === 1 ? "match" : "matches"}
                </p>
              </div>
              <div className="flex max-w-full flex-wrap items-center gap-gutter-sm has-[form]:w-full">
                {canAddMatch(round) && teams.length > 1 && (
                  <MatchForm
                    values={matchFormValues(round.stage)}
                    teams={teams}
                    firstDay={firstDay}
                    lastDay={lastDay}
                    action={addMatchAction.bind(null, slug, round.id)}
                    success="Match added"
                  >
                    <Plus aria-hidden />
                    Add match
                  </MatchForm>
                )}
                <RoundNameForm name={round.name} action={renameRoundAction.bind(null, slug, round.id)} success="Round renamed">
                  <Pencil aria-hidden />
                  Rename
                </RoundNameForm>
                {canDelete(round) && (
                  <ConfirmActionButton
                    action={deleteRoundAction.bind(null, slug, round.id)}
                    success="Round deleted"
                    label={`Delete ${round.name}`}
                    size="icon-sm"
                    confirmText={round.matches.length > 0 ? "Yes, delete it and its matches" : "Yes, delete"}
                  >
                    <Trash2 aria-hidden />
                  </ConfirmActionButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
