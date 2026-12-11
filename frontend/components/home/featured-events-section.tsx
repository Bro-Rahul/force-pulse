"use client";

import { useState } from "react";
import { SectionHeading } from "@/components/common/ui/section-heading";
import type { SportSlug } from "@/types/tournament";
import { EventCard } from "./event-card";
import { EVENT_FILTERS, FEATURED_TOURNAMENTS } from "@/constants/home";

export function FeaturedEventsSection() {
  const [sport, setSport] = useState<SportSlug | "all">("all");
  const visible =
    sport === "all" ? FEATURED_TOURNAMENTS : FEATURED_TOURNAMENTS.filter((t) => t.sport === sport);

  return (
    <section
      aria-labelledby="tournaments-title"
      className="bg-surface-container border-b border-outline-variant py-12"
    >
      <div className="container-page">
        <SectionHeading
          id="tournaments-title"
          title="Featured tournaments & auctions"
          description="Explore active leagues, open registrations, and completed player auctions on Force Pulse."
          className="mb-gutter-lg"
          action={
            <div role="group" aria-label="Filter events by sport" className="flex flex-wrap items-center gap-gutter-sm">
              {EVENT_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className="chip"
                  aria-pressed={sport === filter.value}
                  onClick={() => setSport(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          }
        />

        {visible.length > 0 ? (
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {visible.map((tournament) => (
              <li key={tournament.id}>
                <EventCard tournament={tournament} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="card text-body-md text-on-surface-variant text-center">
            No featured events for this sport yet.
          </p>
        )}
      </div>
    </section>
  );
}
