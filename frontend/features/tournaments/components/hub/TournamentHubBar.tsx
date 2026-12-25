import { createElement } from "react";
import Link from "next/link";
import { Circle, CircleCheck, SquarePen, Trophy } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import { sportIcon } from "@/common/lib/sportIcon";
import { tournamentListUrl, type TournamentFiltersType } from "@/features/tournaments/services/tournamentUrls.service";
import type { SportType, TournamentPhase } from "@/features/tournaments/types/TournamentApiTypes";
import { TournamentSearch } from "./TournamentSearch";

const STATUSES: { status: TournamentPhase; label: string }[] = [
  { status: "live", label: "Live" },
  { status: "upcoming", label: "Upcoming" },
  { status: "past", label: "Past" },
];

type TournamentHubBarProps = {
  path: typeof ROUTES.tournaments | typeof ROUTES.myTournaments;
  filters: TournamentFiltersType;
  /** How many each page lists without filters; null when unknown. */
  counts: { all: number | null; mine: number | null };
};

/** Browse / My tournaments, search, sports and statuses. They are links, so every choice is in the URL. */
export function TournamentHubBar({ path, filters, counts }: TournamentHubBarProps) {
  const pages = [
    { href: ROUTES.tournaments, label: "Browse tournaments", Icon: Trophy, count: counts.all },
    { href: ROUTES.myTournaments, label: "My tournaments", Icon: SquarePen, count: counts.mine },
  ];
  const toggled = (status: TournamentPhase) =>
    filters.statuses.includes(status)
      ? filters.statuses.filter((item) => item !== status)
      : [...filters.statuses, status];

  return (
    <div className="border-b border-outline-variant bg-surface-container-lowest">
      <div className="page-container flex flex-col gap-gutter-md py-gutter-md">
        <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
          <nav
            aria-label="Tournament lists"
            className="flex flex-col gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-low p-1.5 sm:flex-row sm:self-start lg:self-auto"
          >
            {pages.map(({ href, label, Icon, count }) => (
              <Link
                key={href}
                href={tournamentListUrl(href, filters)}
                scroll={false}
                aria-current={href === path ? "page" : undefined}
                className="group inline-flex min-h-10 items-center gap-gutter-sm rounded-lg px-gutter-md py-2 type-label text-on-surface transition-state hover:bg-surface-container-lowest focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:bg-primary aria-[current=page]:text-on-primary"
              >
                <Icon className="size-4.5" aria-hidden />
                {label}
                {count !== null && (
                  <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-surface-variant px-1.5 py-0.5 type-mono text-primary group-aria-[current=page]:bg-secondary-container group-aria-[current=page]:text-on-secondary-container">
                    {count}
                  </span>
                )}
              </Link>
            ))}
          </nav>
          <TournamentSearch path={path} filters={filters} />
        </div>

        <div className="flex flex-col justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md lg:flex-row lg:items-center">
          <div role="group" aria-label="Filter by sport" className="flex flex-wrap items-center gap-gutter-sm">
            {[undefined, ...(Object.keys(SPORT_LABELS) as SportType[])].map((sport) => (
              <Link
                key={sport ?? "all"}
                href={tournamentListUrl(path, { ...filters, sport })}
                scroll={false}
                aria-current={filters.sport === sport ? "true" : undefined}
                className="chip"
              >
                {sport && createElement(sportIcon(sport), { className: "size-4", "aria-hidden": true })}
                {sport ? SPORT_LABELS[sport] : "All sports"}
              </Link>
            ))}
          </div>
          <div role="group" aria-label="Filter by status" className="flex flex-wrap items-center gap-gutter-sm">
            <span className="text-label-sm text-on-surface-variant" aria-hidden>
              Status:
            </span>
            {STATUSES.map(({ status, label }) => {
              const chosen = filters.statuses.includes(status);
              const Icon = chosen ? CircleCheck : Circle;
              return (
                <Link
                  key={status}
                  href={tournamentListUrl(path, { ...filters, statuses: toggled(status) })}
                  scroll={false}
                  aria-current={chosen ? "true" : undefined}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 type-label text-on-surface transition-state hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary aria-current:border-primary aria-current:bg-surface-variant aria-current:text-primary"
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
