import Link from "next/link";
import { withParams } from "@/common/services/searchParams.service";
import type { TournamentPhase } from "@/features/tournaments/types/TournamentApiTypes";

const FILTERS: { status: TournamentPhase | undefined; label: string }[] = [
  { status: undefined, label: "All" },
  { status: "live", label: "Live" },
  { status: "upcoming", label: "Upcoming" },
  { status: "past", label: "Past" },
];

type MatchFilterProps = { path: string; status: TournamentPhase | undefined };

/** All / Live / Upcoming / Past, as links that set `?status=`. */
export function MatchFilter({ path, status }: MatchFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter matches by status"
      className="flex gap-gutter-xs rounded-xl border border-outline-variant bg-surface-container-lowest p-1"
    >
      {FILTERS.map((filter) => (
        <Link
          key={filter.label}
          href={withParams(path, { status: filter.status })}
          scroll={false}
          aria-current={filter.status === status ? "true" : undefined}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-label-sm text-on-surface transition-state hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary aria-[current=true]:bg-primary aria-[current=true]:text-on-primary"
        >
          {filter.status === "live" && <span className="size-1.5 rounded-full bg-success" aria-hidden />}
          {filter.label}
        </Link>
      ))}
    </div>
  );
}
