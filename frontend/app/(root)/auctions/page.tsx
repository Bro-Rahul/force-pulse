import type { Metadata } from "next";
import { Suspense } from "react";
import { getManagedTournaments } from "@/features/organise/data";
import { AuctionsHub } from "@/features/auctions/components/AuctionsHub";
import { getMyAuctions } from "@/features/auctions/data";

export const metadata: Metadata = {
  title: "My auctions · Force Pulse",
};

async function MyAuctions() {
  const [auctions, tournaments] = await Promise.all([getMyAuctions(), getManagedTournaments()]);
  return <AuctionsHub auctions={auctions} tournaments={tournaments.map(({ id, name }) => ({ id, name }))} />;
}

export default function AuctionsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading your auctions…</p>
        </div>
      }
    >
      <MyAuctions />
    </Suspense>
  );
}
