import type { Metadata } from "next";
import { Suspense } from "react";
import { getManagedTournaments } from "@/features/organise/data";
import { AuctionDetail } from "@/features/auctions/components/AuctionDetail";
import { ROUTES } from "@/common/constants/routes";
import { siteOrigin } from "@/common/lib/siteOrigin";
import { getMyAuction } from "@/features/auctions/data";

/** Signed-in only, with a dynamic id, so it opts out of instant-navigation validation like the team page. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/auctions/[auctionId]">): Promise<Metadata> {
  const auction = await getMyAuction((await params).auctionId);
  return { title: `${auction.name} · Auctions · Force Pulse` };
}

async function AuctionContent({ params }: { params: PageProps<"/auctions/[auctionId]">["params"] }) {
  const { auctionId } = await params;
  const [auction, tournaments, origin] = await Promise.all([
    getMyAuction(auctionId),
    getManagedTournaments(),
    siteOrigin(),
  ]);
  const options = tournaments.map(({ id, name }) => ({ id, name }));
  // Still linked, though the user no longer manages it.
  if (auction.tournamentId !== null && !options.some(({ id }) => id === auction.tournamentId)) {
    options.unshift({ id: auction.tournamentId, name: auction.tournamentName ?? "Linked tournament" });
  }
  return (
    <AuctionDetail
      auction={auction}
      tournaments={options}
      overlayLink={origin + ROUTES.auctions.overlay(auction.overlayToken)}
    />
  );
}

export default function AuctionPage({ params }: PageProps<"/auctions/[auctionId]">) {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading the auction…</p>
        </div>
      }
    >
      <AuctionContent params={params} />
    </Suspense>
  );
}
