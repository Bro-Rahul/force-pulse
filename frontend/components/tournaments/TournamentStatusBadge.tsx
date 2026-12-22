import { cn } from "@/lib/utils";
import type { TournamentPhase, TournamentStatusType } from "@/types/tournaments/TournamentApiTypes";

const STATUS: Record<TournamentStatusType, { label: string; tone: string }> = {
  DRAFT: { label: "Draft", tone: "badge-gold" },
  LIVE: { label: "Published", tone: "badge-success" },
  DELETED: { label: "Deleted", tone: "badge-error" },
};

const PHASE: Record<TournamentPhase, { label: string; tone: string }> = {
  upcoming: { label: "Upcoming", tone: "badge-gold" },
  live: { label: "Live now", tone: "badge-success" },
  past: { label: "Finished", tone: "bg-surface-container-high text-on-surface-variant" },
};

/** For visitors: whether it's upcoming, being played or finished. */
export function TournamentPhaseBadge({ phase }: { phase: TournamentPhase }) {
  return <span className={cn("badge shrink-0", PHASE[phase].tone)}>{PHASE[phase].label}</span>;
}

/** For organisers: whether the public can see it. */
export function TournamentStatusBadge({ status }: { status: TournamentStatusType }) {
  return <span className={cn("badge shrink-0", STATUS[status].tone)}>{STATUS[status].label}</span>;
}
