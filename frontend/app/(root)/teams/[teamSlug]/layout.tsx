import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/common/components/ui/skeleton";
import { ROUTES } from "@/common/constants/routes";
import { siteOrigin } from "@/common/lib/siteOrigin";
import { TeamHeader } from "@/features/teams/components/profile/TeamHeader";
import { TeamTabs } from "@/features/teams/components/TeamTabs";
import { getTeam, getTeamAccess, getTeamEntries } from "@/features/teams/data";

/** Per-request pages with a dynamic slug, so they opt out of instant-navigation validation like the tournament's. */
export const instant = false;

type Props = LayoutProps<"/teams/[teamSlug]">;

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { teamName } = await getTeam((await params).teamSlug);
  return { title: { template: `%s · ${teamName} · Force Pulse`, default: `${teamName} · Force Pulse` } };
}

async function Header({ params }: Pick<Props, "params">) {
  const [{ team, isAdmin }, origin] = await Promise.all([getTeamAccess((await params).teamSlug), siteOrigin()]);
  return <TeamHeader team={team} isAdmin={isAdmin} origin={origin} />;
}

async function Tabs({ params }: Pick<Props, "params">) {
  const { team, isAdmin } = await getTeamAccess((await params).teamSlug);
  const entries = await getTeamEntries(team.teamId);
  return (
    <>
      <TeamTabs
        slug={team.slug}
        memberCount={team.teamPlayers.length}
        inviteCount={team.invitedPlayers.length}
        tournamentCount={entries.length}
        isAdmin={isAdmin}
      />
      {isAdmin && !team.sport && (
        <p className="rounded-xl bg-secondary-container p-gutter-lg type-body text-on-secondary-container">
          Choose this team&apos;s sport in{" "}
          <Link href={ROUTES.teams.detail(team.slug, "settings")} className="underline underline-offset-4">
            Settings
          </Link>{" "}
          to give players roles and enter tournaments.
        </p>
      )}
    </>
  );
}

/** Stitch "Team Profile, Roster & Player Meta": the header and tabs around whichever tab's page is open. */
export default function TeamLayout({ params, children }: Props) {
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
