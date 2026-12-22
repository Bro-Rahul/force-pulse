"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, Trash2 } from "lucide-react";
import { deleteAuctionAction, updateAuctionAction } from "@/app/(root)/auctions/actions";
import { TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import type { AuctionType } from "@/types/auctions/AuctionApiTypes";
import { AuctionFields, type TournamentOption } from "./AuctionFields";
import { ConfirmButton } from "./ConfirmButton";

export function AuctionRules({ auction, tournaments }: { auction: AuctionType; tournaments: TournamentOption[] }) {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => updateAuctionAction(auction.id, data), {
      success: "Rules saved.",
      onSuccess: () => setErrors({}),
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <TeamSectionCard title="Name and rules" icon={SlidersHorizontal} description="Set these before the bidding starts.">
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={pending}
          className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-12"
        >
          <AuctionFields auction={auction} tournaments={tournaments} errors={errors} />
          <Button type="submit" disabled={pending} className="md:col-span-12 md:justify-self-end">
            {pending ? "Saving…" : "Save rules"}
          </Button>
        </form>
      </TeamSectionCard>

      <TeamSectionCard title="Delete auction" icon={Trash2}>
        <div className="flex flex-col justify-between gap-gutter-md p-gutter-lg sm:flex-row sm:items-center">
          <p className="type-body text-on-surface-variant">
            Removes its teams, players and results for good. Download the results first if you need them.
          </p>
          <ConfirmButton
            confirmText="Yes, delete it"
            pending={pending}
            onConfirm={() =>
              run(() => deleteAuctionAction(auction.id), {
                success: `${auction.name} deleted.`,
                onSuccess: () => router.replace(ROUTES.auctions.root),
              })
            }
          >
            <Trash2 aria-hidden />
            Delete auction
          </ConfirmButton>
        </div>
      </TeamSectionCard>
    </div>
  );
}
