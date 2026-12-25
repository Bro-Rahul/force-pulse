"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, SquarePen } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { updateTeamAction } from "@/features/teams/actions";
import { TeamFields } from "@/features/teams/components/TeamFields";
import { SectionCard } from "@/common/components/SectionCard";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { teamFormValues } from "@/features/teams/services/teamForms.service";
import type { TeamDetailType } from "@/features/teams/types/TeamApiTypes";
import { teamValidator, type TeamValidatorType } from "@/features/teams/validators/teamValidators";

/** The team profile as the admin sees it, with its save button in the heading. */
export function EditTeamForm({ team }: { team: TeamDetailType }) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const form = useForm<TeamValidatorType>({
    resolver: zodResolver(teamValidator),
    defaultValues: teamFormValues(team),
  });

  const onSubmit = (values: TeamValidatorType) =>
    run(() => updateTeamAction(team.teamId, values), {
      success: "Team profile saved.",
      onSuccess: ({ slug }) => {
        // Keeps what was saved, without the logo file that has now been uploaded.
        form.reset({ ...values, teamBanner: null });
        // The page's address comes from the team's name.
        if (slug !== team.slug) router.replace(ROUTES.teams.detail(slug, "settings"));
      },
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        aria-busy={pending}
      >
        <SectionCard
          tinted
          title="Team profile"
          icon={SquarePen}
          description="Update the team name, home ground, and club bio"
          badge={<span className="badge badge-gold">Team admin only</span>}
          action={
            <Button type="submit" disabled={pending}>
              <Save aria-hidden />
              {pending ? "Saving…" : "Save team profile"}
            </Button>
          }
        >
          <div className="grid grid-cols-1 items-start gap-gutter-md p-gutter-lg md:grid-cols-12">
            <TeamFields team={team} />
          </div>
        </SectionCard>
      </form>
    </FormProvider>
  );
}
