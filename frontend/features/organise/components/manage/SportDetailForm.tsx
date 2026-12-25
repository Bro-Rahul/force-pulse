"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { updateSportDetailAction } from "@/features/organise/actions";
import { SportFields } from "@/features/organise/components/SportFields";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { sportFormValues } from "@/features/organise/services/tournamentForms.service";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";
import { sportDetailValidator, type SportDetailValidatorType } from "@/features/organise/validators/tournamentValidators";
import { SaveChangesButton } from "./SaveChangesButton";

type SportDetailFormProps = { slug: string; sportDetail: SportDetailType; hasTeams: boolean };

/** Edits a tournament's sport, format and number of teams. */
export function SportDetailForm({ slug, sportDetail, hasTeams }: SportDetailFormProps) {
  const { pending, run } = useServerAction();
  const form = useForm<SportDetailValidatorType>({
    resolver: zodResolver(sportDetailValidator),
    defaultValues: sportFormValues(sportDetail),
  });

  const onSubmit = (values: SportDetailValidatorType) =>
    run(() => updateSportDetailAction(slug, values), {
      success: "Changes saved.",
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        aria-busy={pending}
        className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-12"
      >
        <SportFields sportLocked={hasTeams} />
        <SaveChangesButton pending={pending} />
      </form>
    </FormProvider>
  );
}
