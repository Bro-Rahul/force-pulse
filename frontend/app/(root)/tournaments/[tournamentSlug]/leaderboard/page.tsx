import type { Metadata } from "next";
import { Medal } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabMessage } from "@/common/components/TabStates";

export const metadata: Metadata = { title: "Leaderboard" };

/** The backend doesn't record players' scores yet, so there is nothing to rank. */
export default function LeaderboardPage() {
  return (
    <SectionCard title="Tournament leaderboard" icon={Medal} description="Top performers across every match">
      <TabMessage>No player scores yet.</TabMessage>
    </SectionCard>
  );
}
