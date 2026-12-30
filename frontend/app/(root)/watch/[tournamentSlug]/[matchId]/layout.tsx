import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClipboardPen } from "lucide-react";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { LiveCommentary } from "@/features/tournaments/components/live/LiveCommentary";
import { LiveMatchProvider } from "@/features/tournaments/components/live/LiveMatchProvider";
import { LiveScoreboard } from "@/features/tournaments/components/live/LiveScoreboard";
import { LiveTabs } from "@/features/tournaments/components/live/LiveTabs";
import { MatchInfo } from "@/features/tournaments/components/live/MatchInfo";
import { getMatchWithEvents, getTournamentAccess } from "@/features/tournaments/data";
import { TO_BE_DECIDED } from "@/features/tournaments/services/matches.service";
import { isTournamentFinished } from "@/features/tournaments/services/tournaments.service";

/** Per-request pages with a dynamic slug, so they opt out of instant-navigation validation like the tournament's. */
export const instant = false;

type Props = LayoutProps<"/watch/[tournamentSlug]/[matchId]">;

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { tournamentSlug, matchId } = await params;
  const { match } = await getMatchWithEvents(tournamentSlug, matchId);
  const name = `${match.teamA?.name ?? TO_BE_DECIDED} vs ${match.teamB?.name ?? TO_BE_DECIDED} · Force Pulse`;
  return { title: { template: `%s · ${name}`, default: name } };
}

/** Only for those who manage the tournament, and only while there is something to score. */
async function ScorerLink({ slug, matchId }: { slug: string; matchId: number }) {
  if (!(await getTournamentAccess(slug)).managed) return null;
  return (
    <Link
      href={ROUTES.matchScorer(slug, matchId)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-inverse-primary/20 bg-primary-container px-3 py-1 text-label-sm text-on-primary-container transition-state hover:border-secondary-container focus-visible:outline-2 focus-visible:outline-secondary-container"
    >
      <ClipboardPen className="size-3.5" aria-hidden />
      Scorer controls
    </Link>
  );
}

async function Watch({ params, children }: Props) {
  const { tournamentSlug: slug, matchId } = await params;
  const { tournament, match, teams, events } = await getMatchWithEvents(slug, matchId);
  if (tournament.sportDetail.sport !== "FOOTBALL") redirect(ROUTES.tournamentDetail(slug));
  if (!events || !teams) {
    return <TabMessage alert>We can&apos;t load this match right now. Please try again shortly.</TabMessage>;
  }
  // Only what the page shows goes to the browser.
  const entries = teams
    .filter(({ id }) => id === match.teamA?.id || id === match.teamB?.id)
    .map(({ id, players }) => ({
      id,
      players: players.map(({ memberId, username, roleName }) => ({ memberId, username, roleName })),
    }));
  const mayBeScored = match.teamA && match.teamB && !isTournamentFinished(tournament);

  return (
    <LiveMatchProvider
      key={match.id}
      initial={{ match, events }}
      tournament={{ name: tournament.name, slug, venue: tournament.venue, sportDetail: tournament.sportDetail }}
      entries={entries}
    >
      <LiveScoreboard
        scorerLink={
          mayBeScored && (
            <Suspense>
              <ScorerLink slug={slug} matchId={match.id} />
            </Suspense>
          )
        }
      />
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-8">
            <LiveTabs slug={slug} matchId={match.id} />
            {children}
          </div>
          <aside aria-label="Commentary and match info" className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-4">
            <LiveCommentary />
            <MatchInfo />
          </aside>
        </div>
      </div>
    </LiveMatchProvider>
  );
}

/** Stitch "Football Live Scoring Board": the scoreboard around whichever tab's page is open, for everyone. */
export default function WatchLayout(props: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Watch {...props} />
    </Suspense>
  );
}
