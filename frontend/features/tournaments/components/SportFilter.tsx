"use client";

import { createContext, use, useState } from "react";
import { SPORT_LABELS } from "@/common/constants/sports";
import type { SportType } from "@/features/tournaments/types/TournamentApiTypes";

const SportFilterContext = createContext<{
  sport: SportType | null;
  setSport: (sport: SportType | null) => void;
} | null>(null);

function useSportFilter() {
  const filter = use(SportFilterContext);
  if (!filter) throw new Error("Render this inside <SportFilter>");
  return filter;
}

/** Filters the `SportFilterItem`s inside it, which can be rendered on the server. */
export function SportFilter({ children }: { children: React.ReactNode }) {
  const [sport, setSport] = useState<SportType | null>(null);
  return <SportFilterContext value={{ sport, setSport }}>{children}</SportFilterContext>;
}

/** "All sports" and a chip for each sport. */
export function SportFilterChips({ sports }: { sports: SportType[] }) {
  const { sport, setSport } = useSportFilter();
  return (
    <div role="group" aria-label="Filter tournaments by sport" className="flex flex-wrap items-center gap-gutter-sm">
      {[null, ...sports].map((item) => (
        <button
          key={item ?? "all"}
          type="button"
          aria-pressed={sport === item}
          onClick={() => setSport(item)}
          className="chip"
        >
          {item ? SPORT_LABELS[item] : "All sports"}
        </button>
      ))}
    </div>
  );
}

/** List item shown while its sport is chosen, or all are. */
export function SportFilterItem({ sport, children }: { sport: SportType; children: React.ReactNode }) {
  const filter = useSportFilter();
  if (filter.sport && filter.sport !== sport) return null;
  return <li className="grid">{children}</li>;
}
