import type { Metadata } from "next";
import { Suspense } from "react";
import { getManagedTournaments } from "@/app/(root)/organise/data";
import { AuctionsHub } from "@/components/auctions/AuctionsHub";
import { getMyAuctions } from "./data";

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
