import Link from "next/link";
import { ChevronRight, CirclePlus, Gavel } from "lucide-react";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { ROUTES } from "@/constants/routes";
import { SPORT_LABELS } from "@/constants/tournaments";
import { pluralise } from "@/lib/teams";
import type { AuctionSummaryType } from "@/types/auctions/AuctionApiTypes";
import type { TournamentOption } from "./AuctionFields";
import { CreateAuctionForm } from "./CreateAuctionForm";

export function AuctionsHub({ auctions, tournaments }: { auctions: AuctionSummaryType[]; tournaments: TournamentOption[] }) {
  return (
    <>
      <section aria-labelledby="auctions-heading" className="border-b border-primary-container bg-primary text-on-primary">
        <div className="page-container flex flex-col gap-gutter-xs py-gutter-xl">
          <span className="badge badge-gold gap-1.5 self-start">
            <Gavel className="size-3.5" aria-hidden />
            Player auctions
          </span>
          <h1 id="auctions-heading" className="type-headline-lg text-on-primary">
            My auctions
          </h1>
          <p className="max-w-prose type-body text-on-primary/80">
            Set the rules, add teams and players, then run the bidding live. Purses are worked out for you.
          </p>
        </div>
      </section>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          {auctions.length > 0 && (
            <TeamSectionCard title="My auctions" icon={Gavel} badge={<CountBadge>{auctions.length}</CountBadge>}>
              <ul className="grid grid-cols-1 gap-gutter-lg p-gutter-lg md:grid-cols-2">
                {auctions.map((auction) => (
                  <li key={auction.id}>
                    <Link href={ROUTES.auctions.detail(auction.id)} className="card-interactive h-full">
                      <span className="badge badge-sport self-start">{SPORT_LABELS[auction.sport]}</span>
                      <span className="flex items-center justify-between gap-gutter-sm">
                        <span className="min-w-0 type-title-lg wrap-break-word text-on-surface">{auction.name}</span>
                        <ChevronRight className="size-5 shrink-0 text-primary" aria-hidden />
                      </span>
                      <span className="type-body tabular-nums text-on-surface-variant">
                        {[
                          auction.tournamentName,
                          pluralise(auction.teams, "team"),
                          `${auction.sold} of ${pluralise(auction.players, "player")} sold`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </TeamSectionCard>
          )}

          <TeamSectionCard
            title="Create an auction"
            icon={CirclePlus}
            description="You can change all of this later. Teams and players come next."
          >
            <CreateAuctionForm tournaments={tournaments} />
          </TeamSectionCard>
        </div>
      </div>
    </>
  );
}
