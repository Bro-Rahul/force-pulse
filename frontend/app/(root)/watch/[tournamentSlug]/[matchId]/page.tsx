import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { LiveMatch } from "@/features/tournaments/components/live/LiveMatch";
import { getMatchWithEvents } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Watch live · Force Pulse" };

/** Per-request page with a dynamic slug, so it opts out of instant-navigation validation like the tournament's. */
export const instant = false;

type Props = PageProps<"/watch/[tournamentSlug]/[matchId]">;

async function Watch({ params }: Pick<Props, "params">) {
  const { tournamentSlug: slug, matchId } = await params;
  const { tournament, match, teams, events } = await getMatchWithEvents(slug, matchId);
  if (tournament.sportDetail.sport !== "FOOTBALL") redirect(ROUTES.tournamentDetail(slug));
  if (!events || !teams) {
    return <TabMessage alert>We can&apos;t load this match right now. Please try again shortly.</TabMessage>;
  }
  // Only what the page shows goes to the browser.
  const entries = teams.filter(({ id }) => id === match.teamA?.id || id === match.teamB?.id);
  return (
    <LiveMatch
      key={match.id}
      initial={{ match, events }}
      tournament={{ name: tournament.name, slug, sportDetail: tournament.sportDetail }}
      entries={entries.map(({ players }) => ({ players }))}
    />
  );
}

/** A match's live scoreboard and events, for everyone. */
export default function WatchPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Watch params={params} />
    </Suspense>
  );
}
