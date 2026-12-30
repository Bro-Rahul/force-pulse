import type { Metadata } from "next";
import { TeamStats } from "@/features/tournaments/components/live/TeamStats";

export const metadata: Metadata = { title: "Team stats" };

export default function StatsPage() {
  return <TeamStats />;
}
