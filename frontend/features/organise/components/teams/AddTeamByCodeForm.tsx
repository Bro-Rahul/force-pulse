"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { FieldErrors } from "@/common/types/ActionTypes";
import { addTournamentTeamByCodeAction } from "@/features/organise/actions";

/** One field: the team's code. A name is only asked for when another team in the tournament already has this team's. */
export function AddTeamByCodeForm({ slug }: { slug: string }) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [needsName, setNeedsName] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const teamCode = String(data.get("teamCode") ?? "");
    const name = String(data.get("name") ?? "");
    if (!teamCode.trim()) return setErrors({ teamCode: "Enter the team code" });
    run(() => addTournamentTeamByCodeAction(slug, teamCode, name), {
      success: "Team added.",
      onSuccess: () => router.replace(ROUTES.tournamentDetail(slug, "teams"), { scroll: false }),
      onFailure: ({ message, errors: found }) => {
        if (found?.name) setNeedsName(true);
        setErrors(found?.name || found?.teamCode ? found : { teamCode: message });
      },
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12"
    >
      <TextField
        label="Team code"
        name="teamCode"
        mono
        required
        autoComplete="off"
        spellCheck={false}
        placeholder="e.g. K7WMP3XR"
        error={errors.teamCode}
        className={needsName ? "md:col-span-4" : "md:col-span-9"}
      />
      {needsName && (
        <TextField
          label="Name in this tournament"
          name="name"
          required
          maxLength={60}
          error={errors.name}
          className="md:col-span-5"
        />
      )}
      <Button type="submit" variant="secondary" disabled={pending} className="h-11 md:col-span-3 md:mt-6.5">
        <UserPlus aria-hidden />
        {pending ? "Adding…" : "Add team"}
      </Button>
    </form>
  );
}
