"use client";

import { useRef, useState, useTransition } from "react";
import { CirclePlus, LoaderCircle, Save } from "lucide-react";
import toast from "react-hot-toast";
import { saveCategoryAction } from "@/app/(root)/organise/actions";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import {
  AGE_LABELS,
  CRICKET_FORMATS,
  FOOTBALL_VARIATIONS,
  FORMAT_LABELS,
  GENDER_LABELS,
  SPORT_LABELS,
  labelOptions,
} from "@/constants/tournaments";
import type { SportType, TournamentCategoryType } from "@/types/tournaments/TournamentApiTypes";

type CategoryFormProps = {
  slug: string;
  /** The game chosen when the tournament was created. */
  defaultSport?: SportType | "";
  /** The category being edited; without it the form adds a new one. */
  category?: TournamentCategoryType;
  /** Called after saving an edit, or cancelling it. */
  onClose?: () => void;
};

/** Adds or edits a category. Cricket and football ask for extra match details, which the backend requires. */
export function CategoryForm({ slug, defaultSport = "", category, onClose }: CategoryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [sport, setSport] = useState<string>(category?.selectedSports ?? defaultSport);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const match = category?.additionalDetails?.sport;
  const cricket = match && "overs" in match ? match : undefined;
  const football = match && "matchDuration" in match ? match : undefined;

  function clearError(field: string) {
    setErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await saveCategoryAction(slug, category?.slug ?? null, data);
        if (!result.ok) {
          setErrors(result.errors ?? {});
          toast.error(result.message);
          return;
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
        return;
      }
      setErrors({});
      if (category) {
        toast.success("Category saved.");
        onClose?.();
        return;
      }
      setSport(defaultSport);
      formRef.current?.reset();
      toast.success("Category added.");
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onChange={(event) => clearError((event.target as unknown as HTMLInputElement).name)}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 gap-gutter-md p-gutter-lg sm:grid-cols-2 lg:grid-cols-3"
    >
      {category ? (
        // The teams already in play this sport.
        <div className="flex flex-col gap-1.5">
          <span className="type-label text-on-surface">Sport</span>
          <p className="py-2.5 type-body text-on-surface-variant">
            {SPORT_LABELS[category.selectedSports]} (can&apos;t be changed)
          </p>
          <input type="hidden" name="selectedSports" value={category.selectedSports} />
        </div>
      ) : (
        <SelectField
          label="Sport"
          name="selectedSports"
          required
          placeholder="Choose a sport"
          options={labelOptions(SPORT_LABELS)}
          value={sport}
          onChange={(event) => setSport(event.target.value)}
          error={errors.selectedSports}
        />
      )}
      <SelectField
        label="Format"
        name="format"
        defaultValue={category?.format ?? ""}
        required
        placeholder="Choose a format"
        options={labelOptions(FORMAT_LABELS)}
        error={errors.format}
      />
      <TextField
        label="Division name"
        name="divisionName"
        defaultValue={category?.divisionName ?? undefined}
        required
        maxLength={255}
        placeholder="e.g. Open or Division A"
        error={errors.divisionName}
      />
      <SelectField
        label="Gender"
        name="genderFormat"
        defaultValue={category?.genderFormat ?? ""}
        required
        placeholder="Who can play?"
        options={labelOptions(GENDER_LABELS)}
        error={errors.genderFormat}
      />
      <SelectField
        label="Age group"
        name="ageFormat"
        defaultValue={category?.ageFormat ?? ""}
        required
        placeholder="Choose an age group"
        options={labelOptions(AGE_LABELS)}
        error={errors.ageFormat}
      />
      <TextField
        label="Number of teams"
        name="totalTeams"
        defaultValue={category?.totalTeams}
        type="number"
        inputMode="numeric"
        min={2}
        mono
        required
        placeholder="8"
        error={errors.totalTeams}
      />
      <TextField
        label="Players per team"
        name="playersPerTeam"
        defaultValue={category?.playersPerTeam}
        type="number"
        inputMode="numeric"
        min={1}
        mono
        required
        placeholder="11"
        error={errors.playersPerTeam}
      />
      <TextField
        label="Substitutes allowed"
        name="substitutesAllow"
        defaultValue={category?.substitutesAllow}
        type="number"
        inputMode="numeric"
        min={0}
        mono
        required
        placeholder="4"
        error={errors.substitutesAllow}
      />

      {sport === "CRICKET" && (
        <>
          <SelectField
            label="Cricket format"
            name="cricketFormate"
            defaultValue={cricket?.cricketFormate ?? ""}
            required
            placeholder="Choose a match type"
            options={CRICKET_FORMATS}
            error={errors.cricketFormate}
          />
          <TextField
            label="Overs per innings"
            name="overs"
            defaultValue={cricket?.overs}
            type="number"
            inputMode="numeric"
            min={1}
            mono
            required
            placeholder="20"
            error={errors.overs}
          />
        </>
      )}
      {sport === "FOOTBALL" && (
        <>
          <SelectField
            label="Team variation"
            name="teamVariation"
            defaultValue={football?.teamVariation ?? ""}
            required
            placeholder="Choose a team size"
            options={FOOTBALL_VARIATIONS}
            error={errors.teamVariation}
          />
          <TextField
            label="Match length (minutes)"
            name="matchDuration"
            defaultValue={football?.matchDuration}
            type="number"
            inputMode="numeric"
            min={1}
            mono
            required
            placeholder="90"
            error={errors.matchDuration}
          />
        </>
      )}

      <div className="col-span-full flex flex-wrap justify-end gap-gutter-sm border-t border-outline-variant pt-gutter-md">
        {category && (
          <Button type="button" variant="outline" size="lg" disabled={pending} onClick={onClose}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
          {pending ? (
            <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : category ? (
            <Save aria-hidden />
          ) : (
            <CirclePlus aria-hidden />
          )}
          {category ? (pending ? "Saving…" : "Save category") : pending ? "Adding…" : "Add category"}
        </Button>
      </div>
    </form>
  );
}
