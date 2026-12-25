import type { Metadata } from "next";
import { Suspense } from "react";
import { getMyAuction } from "@/features/auctions/data";
import { ControlScreen } from "@/features/auctions/components/control/ControlScreen";

export const metadata: Metadata = {
  title: "Control screen · Force Pulse",
};

/** Signed-in only, with a dynamic id, so it opts out of instant-navigation validation like the auction's page. */
export const instant = false;

async function ControlContent({ params }: { params: PageProps<"/auctions/[auctionId]/control">["params"] }) {
  return <ControlScreen auction={await getMyAuction((await params).auctionId)} />;
}

/** Outside the (root) layout, so the operator has the whole window. */
export default function ControlPage({ params }: PageProps<"/auctions/[auctionId]/control">) {
  return (
    <Suspense
      fallback={
        <main className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading the auction…</p>
        </main>
      }
    >
      <ControlContent params={params} />
    </Suspense>
  );
}
