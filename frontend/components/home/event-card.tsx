import { SPORT_LABELS, TOURNAMENT_STATUS_LABELS } from "@/constants/sports";
import type { FeaturedTournament, TournamentStatus } from "@/types/tournament";
import { cn } from "@/utils/cn";
import { formatShortDate } from "@/utils/format";

const statusBadgeClass: Record<TournamentStatus, string> = {
  "registration-open": "bg-secondary-container text-on-secondary-container",
  live: "bg-success text-on-success",
  upcoming: "bg-secondary-container text-on-secondary-container",
  completed: "bg-surface-container text-on-surface-variant",
};

export function EventCard({ tournament }: { tournament: FeaturedTournament }) {
  return (
    <article className="h-full flex flex-col justify-between rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm overflow-hidden">
      <header className="flex flex-col gap-gutter-xs p-gutter-lg bg-surface-variant border-b border-outline-variant">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="badge bg-primary text-on-primary">{SPORT_LABELS[tournament.sport]}</span>
          <span className={cn("badge", statusBadgeClass[tournament.status])}>
            {TOURNAMENT_STATUS_LABELS[tournament.status]}
          </span>
        </div>
        <h3 className="font-title text-title-lg text-on-surface mt-1">{tournament.name}</h3>
        <p className="font-body text-body-md text-on-surface-variant tabular-nums">
          <time dateTime={tournament.startDate}>{formatShortDate(tournament.startDate)}</time>
          {` · ${tournament.participants} · ${tournament.city}`}
        </p>
      </header>

      <p className="p-gutter-lg font-body text-body-md text-on-surface-variant text-pretty flex-1">
        {tournament.description}
      </p>

      <footer className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
        <span className="font-mono text-mono-md text-primary tabular-nums">{tournament.highlight}</span>
        <button type="button" className="btn btn-primary px-gutter-md py-2">
          {tournament.ctaLabel}
        </button>
      </footer>
    </article>
  );
}
