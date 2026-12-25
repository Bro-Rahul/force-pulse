"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { updateAuctionAction } from "@/features/auctions/actions";
import { AuctionFields } from "@/features/auctions/components/AuctionFields";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { auctionFormValues } from "@/features/auctions/services/auctionForms.service";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import type { TournamentOptionType } from "@/features/tournaments/types/TournamentApiTypes";
import { auctionValidator, type AuctionValidatorType } from "@/features/auctions/validators/auctionValidators";

export function AuctionRulesForm({ auction, tournaments }: { auction: AuctionType; tournaments: TournamentOptionType[] }) {
  const { pending, run } = useServerAction();
  const form = useForm<AuctionValidatorType>({
    resolver: zodResolver(auctionValidator),
    defaultValues: auctionFormValues(auction),
  });

  const onSubmit = (values: AuctionValidatorType) =>
    run(() => updateAuctionAction(auction.id, values), {
      success: "Rules saved.",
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
        <Button type="submit" disabled={pending} className="md:col-span-12 md:justify-self-end">
          {pending ? "Saving…" : "Save rules"}
        </Button>
      </form>
    </FormProvider>
  );
}
