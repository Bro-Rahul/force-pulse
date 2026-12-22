"use client";

import { useRef, useState, useTransition } from "react";
import { CirclePlus, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import { createCategoryAction } from "@/app/(root)/organise/actions";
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
import type { SportType } from "@/types/tournaments/TournamentApiTypes";

type CreateCategoryFormProps = {
  slug: string;
  /** The game chosen when the tournament was created. */
  defaultSport?: SportType | "";
};

/** "Add a category" form. Cricket and football ask for extra match details, which the backend requires. */
export function CreateCategoryForm({ slug, defaultSport = "" }: CreateCategoryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [sport, setSport] = useState<string>(defaultSport);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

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
        const result = await createCategoryAction(slug, data);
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
      <SelectField
        label="Format"
        name="format"
        required
        placeholder="Choose a format"
        options={labelOptions(FORMAT_LABELS)}
        error={errors.format}
      />
      <TextField
        label="Division name"
        name="divisionName"
        required
        maxLength={255}
        placeholder="e.g. Open or Division A"
        error={errors.divisionName}
      />
      <SelectField
        label="Gender"
        name="genderFormat"
        required
        placeholder="Who can play?"
        options={labelOptions(GENDER_LABELS)}
        error={errors.genderFormat}
      />
      <SelectField
        label="Age group"
        name="ageFormat"
        required
        placeholder="Choose an age group"
        options={labelOptions(AGE_LABELS)}
        error={errors.ageFormat}
      />
      <TextField
        label="Number of teams"
        name="totalTeams"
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
            required
            placeholder="Choose a match type"
            options={CRICKET_FORMATS}
            error={errors.cricketFormate}
          />
          <TextField
            label="Overs per innings"
            name="overs"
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
            required
            placeholder="Choose a team size"
            options={FOOTBALL_VARIATIONS}
            error={errors.teamVariation}
          />
          <TextField
            label="Match length (minutes)"
            name="matchDuration"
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

      <div className="col-span-full flex justify-end border-t border-outline-variant pt-gutter-md">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
          {pending ? (
            <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <CirclePlus aria-hidden />
          )}
          {pending ? "Adding…" : "Add category"}
        </Button>
      </div>
    </form>
  );
}
