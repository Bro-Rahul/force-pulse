"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/home/SectionHeading";
import { cn } from "@/lib/utils";
import { FEATURED_EVENTS, Filter, FILTERS } from "@/constants/home";

export function FeaturedEventsSection() {
  const [filter, setFilter] = useState<Filter>("All sports");
  const events =
    filter === "All sports" ? FEATURED_EVENTS : FEATURED_EVENTS.filter((e) => e.sport === filter);

  return (
    <section id="tournaments" className="scroll-mt-20 border-b border-outline-variant bg-surface-container py-12">
      <div className="page-container flex flex-col gap-gutter-lg">
        <SectionHeading
          title="Featured tournaments & auctions"
          description="Explore active leagues, open registrations, and completed player auctions on Force Pulse."
          action={
            <div role="group" aria-label="Filter events by sport" className="flex flex-wrap items-center gap-gutter-sm">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className="chip"
                >
                  {f}
                </button>
              ))}
            </div>
          }
        />

        <ul className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3" aria-live="polite">
          {events.map((event) => (
            <li key={event.title}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card">
                <header className="flex flex-col gap-gutter-xs border-b border-outline-variant bg-surface-variant p-gutter-lg">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="badge bg-primary text-on-primary">{event.sport}</span>
                    <span className={cn("badge", event.status.tone === "gold" ? "badge-gold" : "badge-success")}>
                      {event.status.label}
                    </span>
                  </div>
                  <h3 className="mt-1 type-title-lg text-on-surface">{event.title}</h3>
                  <p className="type-body tabular-nums text-on-surface-variant">{event.meta}</p>
                </header>
                <p className="flex-1 p-gutter-lg type-body text-on-surface-variant">{event.description}</p>
                <footer className="flex items-center justify-between gap-gutter-sm border-t border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md">
                  <span className="type-mono text-primary">{event.stat}</span>
                  <Button>{event.cta}</Button>
                </footer>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
