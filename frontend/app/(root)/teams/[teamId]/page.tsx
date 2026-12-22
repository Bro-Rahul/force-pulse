import type { Metadata } from "next";
import { Suspense } from "react";
import { getSportsTree, requireSessionUser } from "@/app/(root)/profile/data";
import { TeamDetailSkeleton, TeamDetailView } from "@/components/teams/TeamDetailView";
import { ROUTES } from "@/constants/routes";
import { siteOrigin } from "@/lib/siteOrigin";
import { roleOptions } from "@/lib/teams";
import { getOpenCategories, getTeam, getTeamEntries } from "../data";

/**
 * Per-request page (signed-in only, dynamic slug). The shared header reads usePathname() outside Suspense,
 * which a dynamic-param route can't prerender, so this route opts out of instant-navigation validation.
 */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/teams/[teamId]">): Promise<Metadata> {
  const team = await getTeam((await params).teamId);
  return { title: `${team.teamName} · Teams · Force Pulse` };
}

async function TeamPageContent({ params }: { params: PageProps<"/teams/[teamId]">["params"] }) {
  const { teamId: slug } = await params;
  const [user, team, origin] = await Promise.all([requireSessionUser(), getTeam(slug), siteOrigin()]);
  const canEnter = team.adminId === user.id && team.sport !== null;
  const [tree, entries, openCategories] = await Promise.all([
    getSportsTree(),
    getTeamEntries(team.teamId),
    canEnter ? getOpenCategories(team.sport!) : [],
  ]);
  return (
    <TeamDetailView
      team={team}
      currentUserId={user.id}
      roles={roleOptions(tree, team.sport)}
      entries={entries}
      openCategories={openCategories}
      joinBase={origin + ROUTES.teams.join("")}
    />
  );
}

/** The `[teamId]` segment holds the team's slug, which is what the backend looks teams up by. */
export default function TeamPage({ params }: PageProps<"/teams/[teamId]">) {
  return (
    <Suspense
      fallback={<TeamDetailSkeleton />}
    >
      <TeamPageContent params={params} />
    </Suspense>
  );
}
