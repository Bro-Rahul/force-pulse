"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trophy, UserMinus, UserPlus } from "lucide-react";
import { registerTeamAction } from "@/app/(root)/tournaments/actions";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import type { RegisterPlayerType, TournamentCategoryType } from "@/types/tournaments/TournamentApiTypes";

const GENDERS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

type Row = RegisterPlayerType & { key: number };

type RegisterTeamFormProps = {
  tournamentSlug: string;
  tournamentName: string;
  category: TournamentCategoryType;
  me: { name: string; email: string };
};

/** A new team and its players. Starts with the fewest players the category allows, the visitor first. */
export function RegisterTeamForm({ tournamentSlug, tournamentName, category, me }: RegisterTeamFormProps) {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  const min = category.playersPerTeam;
  const max = min + category.substitutesAllow;
  const gender = category.genderFormat === "MEN" ? "MALE" : category.genderFormat === "WOMEN" ? "FEMALE" : "";

  const blank = (key: number): Row => ({ key, username: "", email: "", gender, dateOfBirth: "" });
  const [teamName, setTeamName] = useState("");
  const [nextKey, setNextKey] = useState(min);
  const [players, setPlayers] = useState<Row[]>(() =>
    Array.from({ length: min }, (_, index) =>
      index === 0 ? { ...blank(0), username: me.name, email: me.email } : blank(index),
    ),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function change(index: number, field: keyof RegisterPlayerType, value: string) {
    setPlayers(players.map((player, i) => (i === index ? { ...player, [field]: value } : player)));
    setErrors((current) => ({ ...current, [`playersList[${index}].${field}`]: "" }));
  }

  function remove(index: number) {
    setPlayers(players.filter((_, i) => i !== index));
    // Errors are keyed by position, which has just changed.
    setErrors({});
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const playersList = players.map(({ username, email, gender, dateOfBirth }) => ({ username, email, gender, dateOfBirth }));
    run(() => registerTeamAction(tournamentSlug, category.slug, { teamName, playersList }), {
      success: `${teamName.trim()} is in ${tournamentName}.`,
      onSuccess: ({ teamSlug }) => router.push(ROUTES.teams.detail(teamSlug)),
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={pending} className="flex flex-col">
      <div className="grid gap-gutter-md p-gutter-lg md:grid-cols-2">
        <TextField
          label="Team name"
          name="teamName"
          required
          maxLength={60}
          placeholder="e.g. Bandra Coastal XI"
          value={teamName}
          onChange={(event) => {
            setTeamName(event.target.value);
            setErrors((current) => ({ ...current, teamName: "" }));
          }}
          error={errors.teamName}
        />
      </div>

      <ol className="divide-y divide-outline-variant border-y border-outline-variant">
        {players.map((player, index) => {
          const errorOf = (field: keyof RegisterPlayerType) => errors[`playersList[${index}].${field}`];
          return (
            <li key={player.key} className="p-gutter-lg">
              <fieldset className="flex flex-col gap-gutter-sm">
                <legend className="sr-only">Player {index + 1}</legend>
                <div className="flex min-h-10 items-center justify-between">
                  <span aria-hidden className="type-title-md text-on-surface">
                    Player {index + 1}
                    {index >= min && <span className="type-body text-on-surface-variant"> (substitute)</span>}
                  </span>
                  {players.length > min && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove player ${index + 1}`}
                      title="Remove"
                      disabled={pending}
                      onClick={() => remove(index)}
                    >
                      <UserMinus aria-hidden />
                    </Button>
                  )}
                </div>
                <div className="grid items-start gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
                  <TextField
                    label="Name"
                    required
                    maxLength={100}
                    autoComplete="off"
                    value={player.username}
                    onChange={(event) => change(index, "username", event.target.value)}
                    error={errorOf("username")}
                  />
                  <TextField
                    label="Email"
                    type="email"
                    required
                    autoComplete="off"
                    value={player.email}
                    onChange={(event) => change(index, "email", event.target.value)}
                    error={errorOf("email")}
                  />
                  <SelectField
                    label="Gender"
                    required
                    placeholder="Choose"
                    options={GENDERS}
                    value={player.gender}
                    onChange={(event) => change(index, "gender", event.target.value)}
                    error={errorOf("gender")}
                  />
                  <TextField
                    label="Date of birth"
                    type="date"
                    mono
                    required
                    value={player.dateOfBirth}
                    onChange={(event) => change(index, "dateOfBirth", event.target.value)}
                    error={errorOf("dateOfBirth")}
                  />
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col gap-gutter-md p-gutter-lg">
        <p className="type-body text-on-surface-variant">
          Players without an account get one, which they open by signing in with Google using this email. If a player
          already has an account, the gender and date of birth in it are the ones we check.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <Button
            type="button"
            variant="outline"
            disabled={pending || players.length >= max}
            onClick={() => {
              setPlayers([...players, blank(nextKey)]);
              setNextKey(nextKey + 1);
            }}
          >
            <UserPlus aria-hidden />
            Add a substitute ({players.length - min} of {max - min})
          </Button>
          <Button type="submit" variant="secondary" size="lg" disabled={pending}>
            {pending ? (
              <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden />
            ) : (
              <Trophy aria-hidden />
            )}
            {pending ? "Registering…" : "Register team"}
          </Button>
        </div>
      </div>
    </form>
  );
}
