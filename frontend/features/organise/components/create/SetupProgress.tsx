"use client";

import { createElement } from "react";
import { CircleCheck } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { SPORT_LABELS } from "@/common/constants/sports";
import { sportIcon } from "@/common/lib/sportIcon";
import type { CreateTournamentValidatorType } from "@/features/organise/validators/tournamentValidators";
import { FORMAT_LABELS } from "@/features/tournaments/constants/tournaments";

/** The few words on the create page that follow what has been filled in. */

const useCreateForm = () => useFormContext<CreateTournamentValidatorType>().control;

export function DetailsProgress() {
  const required = useWatch({ control: useCreateForm(), name: ["name", "city", "venue", "startDate", "endDate"] });
  const missing = required.filter((value) => !value.trim()).length;
  return missing > 0 ? (
    <span className="type-mono text-on-surface-variant">{missing} left</span>
  ) : (
    <CircleCheck className="size-4 text-primary" aria-label="Complete" />
  );
}

export const FacilitiesCount = () => useWatch({ control: useCreateForm(), name: "facilities" }).length;

export function TeamsCount() {
  const totalTeams = useWatch({ control: useCreateForm(), name: "totalTeams" });
  return totalTeams ? `${totalTeams} teams` : "–";
}

/** The chosen sport with its icon, or `children` before there is one. */
export function ChosenSport({ children }: { children: React.ReactNode }) {
  const sport = useWatch({ control: useCreateForm(), name: "sport" });
  if (!sport) return children;
  return (
    <>
      {createElement(sportIcon(sport), { className: "size-4", "aria-hidden": true })}
      {SPORT_LABELS[sport]}
    </>
  );
}

export function ChosenFormat() {
  const format = useWatch({ control: useCreateForm(), name: "format" });
  return format ? FORMAT_LABELS[format] : "No format yet";
}
