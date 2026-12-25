import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/common/components/ui/skeleton";
import { siteOrigin } from "@/common/lib/siteOrigin";
import { EntryHeader } from "@/features/tournaments/components/team/EntryHeader";
import { EntryTabs } from "@/features/tournaments/components/team/EntryTabs";
import { getEntryAccess } from "@/features/tournaments/data";

/** Per-request pages with a dynamic slug, so they opt out of instant-navigation validation like the tournament's. */
export const instant = false;

type Props = LayoutProps<"/tournament-teams/[tournamentSlug]/[entryId]">;

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { tournamentSlug, entryId } = await params;
  const { entry, tournament } = await getEntryAccess(tournamentSlug, entryId);
  const name = `${entry.teamName} · ${tournament.name} · Force Pulse`;
  return { title: { template: `%s · ${name}`, default: name } };
}

async function Header({ params }: Pick<Props, "params">) {
  const { tournamentSlug, entryId } = await params;
  const [access, origin] = await Promise.all([getEntryAccess(tournamentSlug, entryId), siteOrigin()]);
  return <EntryHeader {...access} origin={origin} />;
}

async function Tabs({ params }: Pick<Props, "params">) {
  const { tournamentSlug, entryId } = await params;
  const { entry, matches, canManage } = await getEntryAccess(tournamentSlug, entryId);
  return (
    <EntryTabs
      slug={tournamentSlug}
      entryId={entry.id}
      squadCount={entry.players.length}
      inviteCount={entry.players.filter(({ id }) => id === null).length}
      matchCount={matches?.length}
      canManage={canManage}
    />
  );
}

/** Stitch "Tournament Team Management": the header and tabs around whichever tab's page is open. */
export default function TournamentTeamLayout({ params, children }: Props) {
  return (
    <>
      <Suspense fallback={<div className="h-64 bg-primary" aria-busy />}>
        <Header params={params} />
      </Suspense>
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-lg">
          <Suspense fallback={<Skeleton className="h-14 rounded-xl motion-reduce:animate-none" />}>
            <Tabs params={params} />
          </Suspense>
          {children}
        </div>
      </div>
    </>
  );
}
