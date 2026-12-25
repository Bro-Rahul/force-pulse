"use client";

import { createContext, use } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CirclePlus, LoaderCircle } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { createTournamentAction } from "@/features/organise/actions";
import { gameBanner } from "@/features/organise/repository/gameBanner.repo";
import { sportFormValues, tournamentFormValues } from "@/features/organise/services/tournamentForms.service";
import {
  createTournamentValidator,
  type CreateTournamentValidatorType,
} from "@/features/organise/validators/tournamentValidators";

const PendingContext = createContext(false);

type CreateTournamentFormProps = {
  /** The id of the page's heading, which names the form. */
  labelledBy: string;
  /** The page, rendered on the server, with the client fields in it. */
  children: React.ReactNode;
};

/** Holds the form's values and sends them. Opens the new tournament when it's saved. */
export function CreateTournamentForm({ labelledBy, children }: CreateTournamentFormProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const form = useForm<CreateTournamentValidatorType>({
    resolver: zodResolver(createTournamentValidator),
    defaultValues: {
      ...tournamentFormValues(),
      ...sportFormValues(),
      slug: "",
      facilities: [],
      facilityNotes: "",
    },
  });

  const onSubmit = (values: CreateTournamentValidatorType) =>
    run(
      async () =>
        createTournamentAction({ ...values, bannerImage: values.bannerImage ?? (await gameBanner(values.sport)) }),
      {
        onSuccess: ({ slug }) => {
          form.reset();
          toast.success(`${values.name} saved as a draft. Everyone sees it under Upcoming.`, { duration: 6000 });
          router.push(slug ? ROUTES.manageTournament(slug) : ROUTES.myTournaments);
        },
        onFailure: ({ errors }) => showServerErrors(form, errors),
      },
    );

  return (
    <FormProvider {...form}>
      <PendingContext value={pending}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate aria-busy={pending} aria-labelledby={labelledBy}>
          {children}
        </form>
      </PendingContext>
    </FormProvider>
  );
}

/** "Create tournament". The page has two, so both follow the form. */
export function CreateTournamentButton(props: Pick<React.ComponentProps<typeof Button>, "variant" | "className">) {
  const pending = use(PendingContext);
  return (
    <Button {...props} type="submit" size="lg" disabled={pending}>
      {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden /> : <CirclePlus aria-hidden />}
      {pending ? "Creating…" : "Create tournament"}
    </Button>
  );
}
