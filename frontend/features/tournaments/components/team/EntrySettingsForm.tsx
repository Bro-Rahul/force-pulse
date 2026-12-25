"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { updateTournamentTeamAction } from "@/features/tournaments/actions";
import { TournamentTeamFields } from "@/features/tournaments/components/teams/TournamentTeamFields";
import { tournamentTeamValidator, type TournamentTeamValidatorType } from "@/features/tournaments/validators/tournamentTeamValidators";

type EntrySettingsFormProps = { entryId: number; values: TournamentTeamValidatorType };

/** Edits the team's details in this tournament. */
export function EntrySettingsForm({ entryId, values }: EntrySettingsFormProps) {
  const { pending, run } = useServerAction();
  const form = useForm<TournamentTeamValidatorType>({
    resolver: zodResolver(tournamentTeamValidator),
    defaultValues: values,
  });

  const onSubmit = (changed: TournamentTeamValidatorType) =>
    run(() => updateTournamentTeamAction(entryId, changed), {
      success: "Team saved.",
      // The image is uploaded now, so saving again mustn't send it again.
      onSuccess: () => form.reset({ ...changed, teamBanner: null }),
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        aria-busy={pending}
        className="grid grid-cols-1 items-start gap-gutter-md p-gutter-lg md:grid-cols-12"
      >
        <TournamentTeamFields />
        <Button type="submit" disabled={pending} className="h-11 md:col-span-12 md:justify-self-end">
          <Save aria-hidden />
          {pending ? "Saving…" : "Save team"}
        </Button>
      </form>
    </FormProvider>
  );
}
