"use client";

import { useState } from "react";
import { Check, ListPlus, Network, RefreshCw, Save, SquarePen, Trash2, TriangleAlert, Undo2 } from "lucide-react";
import { Bracket, type ClassNames, type Stage } from "react-brackets";
import { ConfirmButton } from "@/common/components/ConfirmButton";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { saveFixturesAction } from "@/features/tournaments/actions";
import {
  drawFixtures,
  drawToRequest,
  customFixtures,
  customToRequest,
  firstStage,
  repeatedPairs,
  swapFixtureTeams,
  withNewRound,
  type CustomRoundType,
  type FixtureTeamType,
} from "@/features/tournaments/services/fixtures.service";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";
import { CustomFixtureEditor } from "./CustomFixtureEditor";

// react-brackets has no styles of its own.
const BRACKET_CLASSES: ClassNames = {
  // There is only ever one group, so its "Group A" title says nothing.
  "group-title": "hidden",
  viewport: "pb-gutter-sm",
  content: "gap-x-14 group-data-[view=paged]/bracket:gap-x-6",
  "round-title":
    "mx-auto mb-gutter-md w-fit rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 text-label-sm text-primary",
  cell: "py-gutter-sm",
  match:
    "w-64 max-w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card transition-state group-data-[view=paged]/bracket:w-full data-highlighted:border-primary data-highlighted:shadow-card-hover",
  participant:
    "flex min-w-0 items-center px-3 py-2.5 transition-state not-first:border-t not-first:border-outline-variant data-highlighted:bg-surface-variant",
  connector: "stroke-outline-variant stroke-2 transition-state data-highlighted:stroke-primary",
  pagination: "mt-gutter-sm flex items-center gap-gutter-xs overflow-x-auto",
  page: "chip shrink-0 data-active:bg-primary data-active:text-on-primary",
  "page-previous": "chip shrink-0 disabled:opacity-50",
  "page-next": "chip shrink-0 disabled:opacity-50",
};

/** A place without a team: one that's still to be decided, or a bye. */
function EmptyPlace({ label }: { label: string }) {
  return (
    <span className="flex min-w-0 items-center gap-gutter-sm type-body text-on-surface-variant">
      <span aria-hidden className="size-10 shrink-0 rounded-xl border border-dashed border-outline" />
      {label}
    </span>
  );
}

const SLOTS = [0, 1] as const;

type FixtureGeneratorProps = {
  slug: string;
  /** Whether fixtures are saved already, which saving replaces. */
  replaces: boolean;
  /** Each with its ready-made logo, and its logo and name as a link. */
  teams: (FixtureTeamType & { logo: React.ReactNode; card: React.ReactNode })[];
  format: SportDetailType["format"];
};

/** Draws the fixtures or lets the organiser arrange their own, and shows them as a bracket. Leaving before saving loses them. */
export function FixtureGenerator({ slug, replaces, teams, format }: FixtureGeneratorProps) {
  const [stage, setStage] = useState<Stage | null>(null);
  /** The draw as it was made, to undo the swaps. */
  const [drawn, setDrawn] = useState<Stage | null>(null);
  /** The organiser's own rounds, shown in place of the draw, which stays for when these are discarded. */
  const [custom, setCustom] = useState<CustomRoundType[] | null>(null);
  const [editing, setEditing] = useState(false);
  const { pending, run } = useServerAction();
  const byId = new Map(teams.map((team) => [String(team.id), team]));
  const shown = custom ? (editing ? null : customFixtures(custom, teams)) : stage;
  const stageName = firstStage(format);
  const hasMatches = custom?.some(({ matches }) => matches.length > 0) ?? stage !== null;
  /** Only a knockout place can be decided later. */
  const incomplete =
    stageName === "LEAGUE" &&
    (custom?.some(({ matches }) => matches.some(({ teamIds }) => teamIds.includes(null))) ?? false);
  // Playing twice can be the plan in their own fixtures.
  const repeated = stage && !custom ? repeatedPairs(stage) : [];

  function generate() {
    const draw = drawFixtures(teams, format);
    setStage(draw);
    setDrawn(draw);
  }

  function startCustom() {
    setCustom(withNewRound([]));
    setEditing(true);
  }

  function discardCustom() {
    setCustom(null);
    setEditing(false);
  }

  function save() {
    const request = custom ? customToRequest(custom, stageName) : stage && drawToRequest(stage);
    if (!request) return;
    run(() => saveFixturesAction(slug, request), {
      success: "Fixtures saved",
      onSuccess: () => {
        setStage(null);
        setDrawn(null);
        discardCustom();
      },
    });
  }

  function hint() {
    const unsaved = replaces ? "Not saved yet. Saving replaces the fixtures below." : "Not saved yet.";
    if (custom) {
      if (editing) return "Name each round, then choose who plays whom. A team can play once in a round.";
      if (incomplete) return "Choose both teams of every match to save these fixtures.";
      return stageName === "KNOCKOUT" ? `${unsaved} You choose who goes on to the next round.` : unsaved;
    }
    if (!stage && replaces) return "Generate or create new fixtures to replace the ones below, until a match is played.";
    if (!stage) return "Generate the fixtures to see who plays whom, or create your own.";
    if (editing)
      return format === "KNOCKOUT"
        ? "Choose a team for a first-round place. The two teams swap places."
        : "Choose a team for a place. The two teams swap places in that round.";
    return format === "LEAGUE_PLUS_KNOCKOUT"
      ? `League stage only, as its results decide the knockout. ${unsaved}`
      : `${unsaved} Generate again for a new draw.`;
  }

  return (
    <div className="flex flex-col gap-gutter-md border-b border-outline-variant p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="min-w-0">
          <h3 className="type-title-md text-on-surface">
            {custom ? "Your own fixtures" : stage ? "Fixture preview" : replaces ? "Fixtures are saved" : "All teams are in"}
          </h3>
          <p className="text-label-sm text-on-surface-variant">{hint()}</p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {!custom && stage !== drawn && (
            <Button variant="ghost" onClick={() => setStage(drawn)}>
              <Undo2 aria-hidden />
              Undo changes
            </Button>
          )}
          {custom && (
            <ConfirmButton variant="ghost" confirmText="Yes, discard" pending={false} onConfirm={discardCustom}>
              <Trash2 aria-hidden />
              Discard
            </ConfirmButton>
          )}
          {!custom && !editing && (
            <Button variant={stage ? "ghost" : "outline"} disabled={pending} onClick={startCustom}>
              <ListPlus aria-hidden />
              Create your own
            </Button>
          )}
          {!custom && !editing && (
            <Button variant={stage ? "outline" : "default"} disabled={pending} onClick={generate}>
              {stage ? <RefreshCw aria-hidden /> : <Network aria-hidden />}
              {stage ? "Generate again" : "Generate fixtures"}
            </Button>
          )}
          {(custom || stage) && (
            <Button
              variant={editing ? "default" : "outline"}
              disabled={!hasMatches || pending}
              onClick={() => setEditing(!editing)}
            >
              {editing ? <Check aria-hidden /> : <SquarePen aria-hidden />}
              {editing ? "Done" : "Edit fixtures"}
            </Button>
          )}
          {!editing && hasMatches && !incomplete && (
            replaces && !pending ? (
              <ConfirmButton variant="default" confirmText="Yes, replace" pending={pending} onConfirm={save}>
                <Save aria-hidden />
                Save fixtures
              </ConfirmButton>
            ) : (
              <Button disabled={pending} onClick={save}>
                <Save aria-hidden />
                {pending ? "Saving…" : "Save fixtures"}
              </Button>
            )
          )}
        </div>
      </div>
      <div role="status" className="empty:hidden">
        {repeated.length > 0 && (
          <p className="flex items-start gap-gutter-sm rounded-lg bg-secondary-container px-gutter-md py-gutter-sm type-body text-on-secondary-container">
            <TriangleAlert className="mt-0.5 size-4.5 shrink-0" aria-hidden />
            <span className="min-w-0 wrap-break-word">These teams now play each other more than once: {repeated.join(", ")}.</span>
          </p>
        )}
      </div>
      {custom && editing && <CustomFixtureEditor teams={teams} rounds={custom} onChange={setCustom} />}
      {shown && (
        <div className="rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md">
          <Bracket
            stage={shown}
            connectorRadius={8}
            className="group/bracket min-w-0"
            classNames={BRACKET_CLASSES}
            renderMatch={(match) => (
              <Bracket.Match>
                {SLOTS.map((index) => (
                  <Bracket.Participant key={index} slot={index}>
                    {({ participant, slot, bye }) => {
                      const team = participant && byId.get(participant.id);
                      if (!team) return <EmptyPlace label={bye ? "Bye" : "To be decided"} />;
                      // A place with an origin is filled by an earlier match.
                      if (!stage || !editing || slot.origin) return team.card;
                      return (
                        <TeamSelect
                          team={team}
                          teams={teams}
                          onChange={(otherId) =>
                            setStage(swapFixtureTeams(stage, match.id, String(team.id), otherId))
                          }
                        />
                      );
                    }}
                  </Bracket.Participant>
                ))}
              </Bracket.Match>
            )}
          />
        </div>
      )}
    </div>
  );
}

type TeamSelectProps = {
  team: FixtureGeneratorProps["teams"][number];
  teams: FixtureTeamType[];
  onChange: (teamId: string) => void;
};

/** A place while editing: the team's logo and a picker for the team to swap it with. */
function TeamSelect({ team, teams, onChange }: TeamSelectProps) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-gutter-sm">
      {team.logo}
      <select
        aria-label={`Swap ${team.name} with`}
        value={team.id}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full min-w-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-gutter-sm type-label text-on-surface transition-state focus:border-primary focus:outline-2 focus:outline-primary/20"
      >
        {teams.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </span>
  );
}
