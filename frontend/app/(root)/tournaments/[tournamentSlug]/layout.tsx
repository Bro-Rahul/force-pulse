import type { Metadata } from "next";
import { Suspense } from "react";
import { PublishControl } from "@/features/organise/components/manage/PublishControl";
import { TournamentHeader } from "@/features/tournaments/components/TournamentHeader";
import { TournamentTabs } from "@/features/tournaments/components/TournamentTabs";
import { getMatches, getTournament, getTournamentAccess } from "@/features/tournaments/data";
import { todayInIndia, tournamentPhase } from "@/features/tournaments/services/tournaments.service";

/** Per-request pages with a dynamic slug, so they opt out of instant-navigation validation like the team page. */
export const instant = false;

type Props = LayoutProps<"/tournaments/[tournamentSlug]">;

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { name, description } = await getTournament((await params).tournamentSlug);
  return {
    title: { template: `%s · ${name} · Force Pulse`, default: `${name} · Force Pulse` },
    description: description ?? undefined,
  };
}

async function HeaderAndTabs({ params }: Pick<Props, "params">) {
  const { tournamentSlug: slug } = await params;
  const [tournament, matches, access] = await Promise.all([
    getTournament(slug),
    getMatches(slug),
    getTournamentAccess(slug),
  ]);
  return (
    <>
      <TournamentHeader
        tournament={tournament}
        phase={tournamentPhase(tournament, todayInIndia())}
        matchCount={matches && matches.length}
        adminActions={access.isAdmin && <PublishControl slug={slug} status={tournament.tournamentStatus} />}
      />
      <TournamentTabs slug={slug} isAdmin={access.isAdmin} />
    </>
  );
}

/** Stitch "Tournament Detail": the header and tabs around whichever tab's page is open. */
export default function TournamentLayout({ params, children }: Props) {
  return (
    <>
      <Suspense fallback={<div className="h-64 bg-primary" aria-busy />}>
        <HeaderAndTabs params={params} />
      </Suspense>
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container">{children}</div>
      </div>
    </>
  );
}
