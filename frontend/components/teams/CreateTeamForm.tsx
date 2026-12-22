"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createTeamAction } from "@/app/(root)/teams/actions";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import { TeamFields } from "./TeamFields";

/** Creates a team, then opens its page to add players. */
export function CreateTeamForm() {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => createTeamAction(data), {
      success: "Team created. Now add your players.",
      onSuccess: ({ slug }) => router.push(ROUTES.teams.detail(slug)),
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-12"
    >
      <TeamFields errors={errors} onLogoError={(teamBanner) => setErrors((current) => ({ ...current, teamBanner }))} />
      <Button type="submit" variant="secondary" disabled={pending} className="md:col-span-12 md:justify-self-end">
        {pending ? "Creating…" : "Create team"}
        <ArrowRight aria-hidden />
      </Button>
    </form>
  );
}
