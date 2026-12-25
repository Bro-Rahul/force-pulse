import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { pluralise } from "@/common/services/text.service";
import { TournamentHubBar } from "@/features/tournaments/components/hub/TournamentHubBar";
import { TournamentHubSkeleton } from "@/features/tournaments/components/hub/TournamentHubSkeleton";
import { HubMessage, TournamentList } from "@/features/tournaments/components/hub/TournamentList";
import { getPublicTournaments, getVisitorTournaments } from "@/features/tournaments/data";
import { filterTournaments } from "@/features/tournaments/services/tournaments.service";
import { readTournamentFilters } from "@/features/tournaments/services/tournamentUrls.service";

export const metadata: Metadata = {
  title: "My tournaments · Force Pulse",
};

async function MyTournaments({ searchParams }: Pick<PageProps<"/tournaments/mine">, "searchParams">) {
  const [tournaments, mine, query] = await Promise.all([getPublicTournaments(), getVisitorTournaments(), searchParams]);
  const filters = readTournamentFilters(query);

  return (
    <>
      <TournamentHubBar
        path={ROUTES.myTournaments}
        filters={filters}
        counts={{ all: tournaments && tournaments.length, mine: mine?.length ?? null }}
      />
      <section aria-labelledby="list-heading" className="page-container flex flex-col gap-gutter-lg py-gutter-xl">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex min-w-0 flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h2 id="list-heading" className="type-headline-md text-on-surface">
                My tournaments
              </h2>
              {mine && <span className="badge badge-sport tabular-nums">{pluralise(mine.length, "tournament")}</span>}
            </div>
            <p className="type-body text-on-surface-variant">Those you created, and those you help to manage.</p>
          </div>
          <Link href={ROUTES.organise} className={buttonVariants({ variant: "secondary", size: "lg" })}>
            <Plus aria-hidden />
            New tournament
          </Link>
        </div>
        {!mine ? (
          <HubMessage alert>We can&apos;t load your tournaments right now. Please try again shortly.</HubMessage>
        ) : mine.length === 0 ? (
          <HubMessage>You don&apos;t manage any tournaments yet.</HubMessage>
        ) : (
          <TournamentList
            tournaments={filterTournaments(mine, filters)}
            managedIds={new Set(mine.map(({ id }) => id))}
            resetHref={ROUTES.myTournaments}
          />
        )}
      </section>
    </>
  );
}

/** `proxy.ts` sends signed-out visitors to /login. */
export default function MyTournamentsPage({ searchParams }: PageProps<"/tournaments/mine">) {
  return (
    <Suspense fallback={<TournamentHubSkeleton />}>
      <MyTournaments searchParams={searchParams} />
    </Suspense>
  );
}
