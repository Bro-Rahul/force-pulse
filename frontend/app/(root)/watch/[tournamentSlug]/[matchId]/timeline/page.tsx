import type { Metadata } from "next";
import { MatchTimeline } from "@/features/tournaments/components/live/MatchTimeline";

export const metadata: Metadata = { title: "Match timeline" };

export default function TimelinePage() {
  return <MatchTimeline />;
}
