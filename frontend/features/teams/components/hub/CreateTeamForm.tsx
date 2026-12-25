"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { createTeamAction } from "@/features/teams/actions";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { teamFormValues } from "@/features/teams/services/teamForms.service";
import { teamValidator, type TeamValidatorType } from "@/features/teams/validators/teamValidators";
import { TeamFields } from "@/features/teams/components/TeamFields";

/** Creates a team, then opens its page to add players. */
export function CreateTeamForm() {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const form = useForm<TeamValidatorType>({
    resolver: zodResolver(teamValidator),
    defaultValues: teamFormValues(),
  });

  const onSubmit = (values: TeamValidatorType) =>
    run(() => createTeamAction(values), {
      success: "Team created. Now add your players.",
      onSuccess: ({ slug }) => router.push(ROUTES.teams.detail(slug)),
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        aria-busy={pending}
        className="grid grid-cols-1 items-start gap-gutter-md p-gutter-lg md:grid-cols-12"
      >
        <TeamFields />
        <Button type="submit" variant="secondary" disabled={pending} className="h-11 md:col-span-6 md:mt-6.5 lg:col-span-2">
          <Check aria-hidden />
          {pending ? "Creating…" : "Create team"}
        </Button>
      </form>
    </FormProvider>
  );
}
