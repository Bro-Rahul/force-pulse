import { cn } from "@/common/lib/utils";
import type { TournamentPhase } from "@/features/tournaments/types/TournamentApiTypes";

const PHASE: Record<TournamentPhase, { label: string; tone: string }> = {
  upcoming: { label: "Upcoming", tone: "badge-gold" },
  live: { label: "Live now", tone: "badge-success" },
  past: { label: "Finished", tone: "bg-surface-container-high text-on-surface-variant" },
};

/** For visitors: whether it's upcoming, live or finished. */
export function TournamentPhaseBadge({ phase }: { phase: TournamentPhase }) {
  return <span className={cn("badge shrink-0", PHASE[phase].tone)}>{PHASE[phase].label}</span>;
}
