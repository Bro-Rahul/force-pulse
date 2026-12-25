"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { tournamentListUrl, type TournamentFiltersType } from "@/features/tournaments/services/tournamentUrls.service";

/** Searches as you type, after a short pause, and keeps the text in the URL. */
export function TournamentSearch({ path, filters }: { path: string; filters: TournamentFiltersType }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The URL can change from elsewhere (Back, "Reset filters"), but never overwrite what is being typed.
  useEffect(() => {
    if (input.current && input.current !== document.activeElement) input.current.value = filters.q;
  }, [filters.q]);
  // Another filter's link has the newest URL, so drop a search that is still waiting.
  useEffect(() => () => clearTimeout(timer.current), [path, filters]);

  const search = () => {
    clearTimeout(timer.current);
    const q = input.current?.value.trim() ?? "";
    if (q !== filters.q) router.replace(tournamentListUrl(path, { ...filters, q }), { scroll: false });
  };

  return (
    <form
      role="search"
      action={path}
      onSubmit={(event) => {
        event.preventDefault();
        search();
      }}
      className="relative w-full lg:w-80"
    >
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-on-surface-variant"
        aria-hidden
      />
      <input
        ref={input}
        name="q"
        type="search"
        maxLength={100}
        defaultValue={filters.q}
        placeholder="Search tournament or city…"
        aria-label="Search tournaments"
        onChange={() => {
          clearTimeout(timer.current);
          timer.current = setTimeout(search, 300);
        }}
        className="h-10 w-full rounded-lg border border-outline-variant bg-surface-container-low pr-gutter-md pl-10 type-body text-on-surface placeholder:text-on-surface-variant focus-visible:outline-2 focus-visible:outline-primary"
      />
    </form>
  );
}
