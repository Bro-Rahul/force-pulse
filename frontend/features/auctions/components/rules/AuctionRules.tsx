"use client";

import { useRouter } from "next/navigation";
import { SlidersHorizontal, Trash2 } from "lucide-react";
import { deleteAuctionAction } from "@/features/auctions/actions";
import { SectionCard } from "@/common/components/SectionCard";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import type { TournamentOptionType } from "@/features/tournaments/types/TournamentApiTypes";
import { AuctionRulesForm } from "./AuctionRulesForm";
import { ConfirmButton } from "@/common/components/ConfirmButton";

export function AuctionRules({ auction, tournaments }: { auction: AuctionType; tournaments: TournamentOptionType[] }) {
  const router = useRouter();
  const { pending, run } = useServerAction();

  return (
    <div className="flex flex-col gap-gutter-lg">
      <SectionCard title="Name and rules" icon={SlidersHorizontal} description="Set these before the bidding starts.">
        <AuctionRulesForm auction={auction} tournaments={tournaments} />
      </SectionCard>

      <SectionCard title="Delete auction" icon={Trash2}>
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
      </SectionCard>
    </div>
  );
}
