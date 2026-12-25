import type { Metadata } from "next";
import { Suspense } from "react";
import { getMyAuction } from "@/features/auctions/data";
import { HostScreen } from "@/features/auctions/components/host/HostScreen";

export const metadata: Metadata = {
  title: "Host screen · Force Pulse",
};

/** Signed-in only, with a dynamic id, so it opts out of instant-navigation validation like the auction's page. */
export const instant = false;

async function HostContent({ params }: { params: PageProps<"/auctions/[auctionId]/host">["params"] }) {
  return <HostScreen auction={await getMyAuction((await params).auctionId)} />;
}

/** Outside the (root) layout, so the auctioneer has the whole window. */
export default function HostPage({ params }: PageProps<"/auctions/[auctionId]/host">) {
  return (
    <Suspense
      fallback={
        <main className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading the auction…</p>
        </main>
      }
    >
      <HostContent params={params} />
    </Suspense>
  );
}
