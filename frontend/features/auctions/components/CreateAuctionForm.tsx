"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { createAuctionAction } from "@/features/auctions/actions";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { auctionFormValues } from "@/features/auctions/services/auctionForms.service";
import type { TournamentOptionType } from "@/features/tournaments/types/TournamentApiTypes";
import { auctionValidator, type AuctionValidatorType } from "@/features/auctions/validators/auctionValidators";
import { AuctionFields } from "./AuctionFields";

/** Creates an auction, then opens its page to add teams and players. */
export function CreateAuctionForm({ tournaments }: { tournaments: TournamentOptionType[] }) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const form = useForm<AuctionValidatorType>({
    resolver: zodResolver(auctionValidator),
    defaultValues: auctionFormValues(),
  });

  const onSubmit = (values: AuctionValidatorType) =>
    run(() => createAuctionAction(values), {
      success: "Auction created. Now add the teams.",
      onSuccess: ({ id }) => router.push(ROUTES.auctions.detail(id)),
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
        <AuctionFields tournaments={tournaments} />
        <Button type="submit" variant="secondary" disabled={pending} className="md:col-span-12 md:justify-self-end">
          {pending ? "Creating…" : "Create auction"}
          <ArrowRight aria-hidden />
        </Button>
      </form>
    </FormProvider>
  );
}
