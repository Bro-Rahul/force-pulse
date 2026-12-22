"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createAuctionAction } from "@/app/(root)/auctions/actions";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import { AuctionFields, type TournamentOption } from "./AuctionFields";

/** Creates an auction, then opens its page to add teams and players. */
export function CreateAuctionForm({ tournaments }: { tournaments: TournamentOption[] }) {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => createAuctionAction(data), {
      success: "Auction created. Now add the teams.",
      onSuccess: ({ id }) => router.push(ROUTES.auctions.detail(id)),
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
      <AuctionFields tournaments={tournaments} errors={errors} />
      <Button type="submit" variant="secondary" disabled={pending} className="md:col-span-12 md:justify-self-end">
        {pending ? "Creating…" : "Create auction"}
        <ArrowRight aria-hidden />
      </Button>
    </form>
  );
}
