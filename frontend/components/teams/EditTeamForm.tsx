"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { updateTeamAction } from "@/app/(root)/teams/actions";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import type { TeamDetailType } from "@/types/teams/TeamApiTypes";
import { TeamFields } from "./TeamFields";

export function EditTeamForm({ team }: { team: TeamDetailType }) {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saves, setSaves] = useState(0);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => updateTeamAction(team.teamId, data), {
      success: "Team saved.",
      onSuccess: ({ slug }) => {
        setErrors({});
        setSaves((count) => count + 1);
        // The page's address comes from the team's name.
        if (slug !== team.slug) router.replace(ROUTES.teams.detail(slug));
      },
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <form
      // Clears the chosen logo file once it's saved.
      key={saves}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-12"
    >
      <TeamFields
        errors={errors}
        onLogoError={(teamBanner) => setErrors((current) => ({ ...current, teamBanner }))}
        team={{ name: team.teamName, sport: team.sport, address: team.address, bio: team.teamBio }}
      />
      <Button type="submit" disabled={pending} className="md:col-span-12 md:justify-self-end">
        <Save aria-hidden />
        {pending ? "Saving…" : "Save team"}
      </Button>
    </form>
  );
}
