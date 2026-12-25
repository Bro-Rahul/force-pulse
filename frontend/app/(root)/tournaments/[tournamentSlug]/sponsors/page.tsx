import type { Metadata } from "next";
import { Award } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabMessage } from "@/common/components/TabStates";

export const metadata: Metadata = { title: "Sponsors" };

/** The backend has no sponsors yet. */
export default function SponsorsPage() {
  return (
    <SectionCard title="Tournament sponsors" icon={Award} description="Partners supporting this tournament">
      <TabMessage>No sponsors yet.</TabMessage>
    </SectionCard>
  );
}
