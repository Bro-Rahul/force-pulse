"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { addTournamentTeamAction } from "@/features/organise/actions";
import { TournamentTeamFields } from "@/features/tournaments/components/teams/TournamentTeamFields";
import { tournamentTeamFormValues } from "@/features/tournaments/services/tournamentTeams.service";
import { tournamentTeamValidator, type TournamentTeamValidatorType } from "@/features/tournaments/validators/tournamentTeamValidators";

/** Makes a team for this tournament only, then opens it to add players. */
export function AddTeamForm({ slug }: { slug: string }) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const form = useForm<TournamentTeamValidatorType>({
    resolver: zodResolver(tournamentTeamValidator),
    defaultValues: tournamentTeamFormValues(),
  });

  const onSubmit = (values: TournamentTeamValidatorType) =>
    run(() => addTournamentTeamAction(slug, values), {
      success: "Team added. Now add its players.",
      onSuccess: ({ entryId, bannerSaved }) => {
        if (!bannerSaved) toast.error("The team was added, but its image wasn't saved.");
        router.push(ROUTES.tournamentTeam(slug, entryId));
      },
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <FormProvider {...form}>
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      aria-busy={pending}
      className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12"
    >
        <TournamentTeamFields />
      <Button type="submit" variant="secondary" disabled={pending} className="h-11 md:col-span-12 md:justify-self-end">
        <Check aria-hidden />
        {pending ? "Saving…" : "Save team to tournament"}
      </Button>
    </form>
    </FormProvider>
  );
}
