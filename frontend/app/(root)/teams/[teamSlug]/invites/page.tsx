import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { getSportsTree } from "@/common/data";
import { siteOrigin } from "@/common/lib/siteOrigin";
import { PlayerInvites } from "@/features/teams/components/invites/PlayerInvites";
import { getTeamAccess } from "@/features/teams/data";
import { roleOptions } from "@/features/teams/services/teams.service";

export const metadata: Metadata = { title: "Invites" };

type Props = Pick<PageProps<"/teams/[teamSlug]/invites">, "params">;

async function Invites({ params }: Props) {
  const [{ team, isAdmin }, tree, origin] = await Promise.all([getTeamAccess((await params).teamSlug), getSportsTree(), siteOrigin()]);
  if (!isAdmin) redirect(ROUTES.teams.detail(team.slug));
  return <PlayerInvites team={team} roles={roleOptions(tree, team.sport)} origin={origin} />;
}

export default function InvitesPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Invites params={params} />
    </Suspense>
  );
}
