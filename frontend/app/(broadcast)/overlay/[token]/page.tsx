import type { Metadata } from "next";
import { Suspense } from "react";
import { OverlayStage } from "@/features/auctions/components/overlay/OverlayStage";

/** The link is a secret, so search engines are kept out. */
export const metadata: Metadata = {
  title: "Live layout · Force Pulse",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const instant = false;

async function Overlay({ params }: { params: PageProps<"/overlay/[token]">["params"] }) {
  return <OverlayStage token={(await params).token} />;
}

export default function OverlayPage({ params }: PageProps<"/overlay/[token]">) {
  return (
    <Suspense>
      <Overlay params={params} />
    </Suspense>
  );
}
