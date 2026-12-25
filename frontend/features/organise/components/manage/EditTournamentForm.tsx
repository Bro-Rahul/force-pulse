"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { updateTournamentAction } from "@/features/organise/actions";
import { TournamentFields, TournamentImageField } from "@/features/organise/components/TournamentFields";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { tournamentFormValues } from "@/features/organise/services/tournamentForms.service";
import type { TournamentDetailsType } from "@/features/tournaments/types/TournamentApiTypes";
import { editTournamentValidator, type EditTournamentValidatorType } from "@/features/organise/validators/tournamentValidators";
import { SaveChangesButton } from "./SaveChangesButton";

type EditTournamentFormProps = {
  slug: string;
  details: TournamentDetailsType;
  hasLogo: boolean;
};

/** Edits a tournament's details and, if others are chosen, its banner and logo. */
export function EditTournamentForm({ slug, details, hasLogo }: EditTournamentFormProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const form = useForm<EditTournamentValidatorType>({
    resolver: zodResolver(editTournamentValidator),
    defaultValues: tournamentFormValues(details),
  });

  const onSubmit = (values: EditTournamentValidatorType) =>
    run(() => updateTournamentAction(slug, values), {
      success: "Changes saved.",
      // Keeps what was saved, without the images that have now been uploaded.
      onSuccess: (saved) => {
        form.reset({ ...values, bannerImage: null, logoImage: null });
        // A new name gives the tournament a new address.
        if (saved.slug !== slug) router.replace(ROUTES.manageTournament(saved.slug));
      },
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
        <TournamentFields
          images={
            <>
              <TournamentImageField
                name="bannerImage"
                label="Replace banner (optional)"
                hint="Upload banner (PNG, JPG or WebP · 16:9 · max 1 MB)"
              />
              <TournamentImageField
                name="logoImage"
                label={hasLogo ? "Replace logo (optional)" : "Tournament logo (optional)"}
                hint="Upload logo (PNG, JPG or WebP · square · max 1 MB)"
              />
            </>
          }
        />
        <SaveChangesButton pending={pending} />
      </form>
    </FormProvider>
  );
}
