import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { siteOrigin } from "@/common/lib/siteOrigin";
import { EntryInvites } from "@/features/tournaments/components/team/EntryInvites";
import { getEntryAccess } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Invites" };

type Props = Pick<PageProps<"/tournament-teams/[tournamentSlug]/[entryId]/invites">, "params">;

async function Invites({ params }: Props) {
  const { tournamentSlug: slug, entryId } = await params;
  const [access, origin] = await Promise.all([getEntryAccess(slug, entryId), siteOrigin()]);
  if (!access.canManage) redirect(ROUTES.tournamentTeam(slug, access.entry.id));
  return <EntryInvites slug={slug} entry={access.entry} entryCode={access.entryCode} origin={origin} />;
}

export default function InvitesPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Invites params={params} />
    </Suspense>
  );
}
