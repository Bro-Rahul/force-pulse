import Link from "next/link";
import { ArrowLeft, Cast, ChartNoAxesColumn, Shield, SlidersHorizontal, Users } from "lucide-react";
import { CoverCard, CoverStats } from "@/common/components/CoverCard";
import { PillTabs } from "@/common/components/PillTabs";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import type { TournamentOptionType } from "@/features/tournaments/types/TournamentApiTypes";
import { AuctionOverlayLink } from "@/features/auctions/components/screens/AuctionOverlayLink";
import { AuctionPlayers } from "@/features/auctions/components/players/AuctionPlayers";
import { AuctionResults } from "@/features/auctions/components/results/AuctionResults";
import { AuctionRules } from "@/features/auctions/components/rules/AuctionRules";
import { AuctionScreens } from "./AuctionScreens";
import { AuctionTeams } from "@/features/auctions/components/teams/AuctionTeams";
import { ScreenDesigner } from "@/features/auctions/components/screens/ScreenDesigner";

type AuctionDetailProps = { auction: AuctionType; tournaments: TournamentOptionType[]; overlayLink: string };

/** One auction for its owner: set it up, open the live screen, and see the results. */
export function AuctionDetail({ auction, tournaments, overlayLink }: AuctionDetailProps) {
  const ready = auction.teams.length >= 2 && auction.players.length > 0;

  return (
    <>
      <CoverCard
        coverLink={
          <Link
            href={ROUTES.auctions.root}
            className="inline-flex items-center gap-gutter-xs type-label text-on-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            My auctions
          </Link>
        }
      >
        <div className="flex min-w-0 flex-col items-start gap-gutter-sm">
          <span className="badge badge-gold">{SPORT_LABELS[auction.sport]} auction</span>
          <h1 className="type-headline-lg wrap-break-word text-primary">{auction.name}</h1>
          {auction.tournamentName && <p className="type-body text-on-surface-variant">For {auction.tournamentName}</p>}
          {!ready && (
            <p className="type-body text-on-surface-variant">Add at least 2 teams and 1 player to start the auction.</p>
          )}
        </div>
        <CoverStats
          stats={[
            { label: "Teams", value: auction.teams.length },
            { label: "Players", value: auction.players.length },
            { label: "Sold", value: auction.players.filter(({ status }) => status === "SOLD").length },
          ]}
        />
      </CoverCard>
      {ready && <AuctionScreens auctionId={auction.id} overlayToken={auction.overlayToken} />}

      <PillTabs
        label="Auction sections"
        tabs={[
          { id: "teams", label: "Teams", icon: <Shield />, panel: <AuctionTeams auction={auction} /> },
          { id: "players", label: "Players", icon: <Users />, panel: <AuctionPlayers auction={auction} /> },
          {
            id: "rules",
            label: "Rules",
            icon: <SlidersHorizontal />,
            panel: <AuctionRules auction={auction} tournaments={tournaments} />,
          },
          {
            id: "screens",
            label: "Screens",
            icon: <Cast />,
            panel: (
              <div className="flex flex-col gap-gutter-lg">
                <ScreenDesigner auction={auction} />
                <AuctionOverlayLink auctionId={auction.id} link={overlayLink} />
              </div>
            ),
          },
          { id: "results", label: "Results", icon: <ChartNoAxesColumn />, panel: <AuctionResults auction={auction} /> },
        ]}
      />
    </>
  );
}
