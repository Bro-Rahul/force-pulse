import type { Metadata } from "next";
import { Suspense } from "react";
import { TabSkeleton } from "@/common/components/TabStates";
import { getSportsTree } from "@/common/data";
import { TeamRoster } from "@/features/teams/components/squad/TeamRoster";
import { getTeamAccess } from "@/features/teams/data";
import { roleOptions } from "@/features/teams/services/teams.service";

export const metadata: Metadata = { title: "Members" };

type Props = Pick<PageProps<"/teams/[teamSlug]/members">, "params">;

async function Members({ params }: Props) {
  const [{ user, team, isAdmin }, tree] = await Promise.all([getTeamAccess((await params).teamSlug), getSportsTree()]);
  return <TeamRoster team={team} currentUserId={user.id} roles={roleOptions(tree, team.sport)} isAdmin={isAdmin} />;
}

export default function MembersPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Members params={params} />
    </Suspense>
  );
}
