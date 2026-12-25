import type { Metadata } from "next";
import { Suspense } from "react";
import { Radio } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { TournamentHubBar } from "@/features/tournaments/components/hub/TournamentHubBar";
import { TournamentHubSkeleton } from "@/features/tournaments/components/hub/TournamentHubSkeleton";
import { HubMessage, TournamentList } from "@/features/tournaments/components/hub/TournamentList";
import { getPublicTournaments, getVisitorTournaments } from "@/features/tournaments/data";
import { filterTournaments } from "@/features/tournaments/services/tournaments.service";
import { readTournamentFilters } from "@/features/tournaments/services/tournamentUrls.service";

export const metadata: Metadata = {
  title: "Tournaments · Force Pulse",
  description: "Live, upcoming and past tournaments on Force Pulse.",
};

const HEADINGS = {
  live: "Currently going on",
  upcoming: "Coming up",
  past: "Finished",
};

async function Tournaments({ searchParams }: Pick<PageProps<"/tournaments">, "searchParams">) {
  const [tournaments, mine, query] = await Promise.all([getPublicTournaments(), getVisitorTournaments(), searchParams]);
  const filters = readTournamentFilters(query);
  const shown = filterTournaments(tournaments ?? [], filters);
  const live = shown.filter(({ phase }) => phase === "live").length;
  const [status, ...others] = filters.statuses;

  return (
    <>
      <TournamentHubBar
        path={ROUTES.tournaments}
        filters={filters}
        counts={{ all: tournaments && tournaments.length, mine: mine?.length ?? null }}
      />
      <section aria-labelledby="list-heading" className="page-container flex flex-col gap-gutter-lg py-gutter-xl">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <h2 id="list-heading" className="type-headline-md text-on-surface">
            {status && others.length === 0 ? HEADINGS[status] : "All tournaments"}
          </h2>
          {live > 0 && (
            <span className="badge badge-success gap-1.5">
              <Radio className="size-3.5" aria-hidden />
              {live} live
            </span>
          )}
        </div>
        {!tournaments ? (
          <HubMessage alert>We can&apos;t load tournaments right now. Please try again shortly.</HubMessage>
        ) : tournaments.length === 0 ? (
          <HubMessage>No tournaments yet.</HubMessage>
        ) : (
          <TournamentList
            tournaments={shown}
            managedIds={new Set(mine?.map(({ id }) => id))}
            resetHref={ROUTES.tournaments}
          />
        )}
      </section>
    </>
  );
}

export default function TournamentsPage({ searchParams }: PageProps<"/tournaments">) {
  return (
    <Suspense fallback={<TournamentHubSkeleton />}>
      <Tournaments searchParams={searchParams} />
    </Suspense>
  );
}
