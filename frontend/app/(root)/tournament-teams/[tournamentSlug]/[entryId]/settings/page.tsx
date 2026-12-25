import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { EntrySettings } from "@/features/tournaments/components/team/EntrySettings";
import { getEntryAccess } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Link and settings" };

type Props = Pick<PageProps<"/tournament-teams/[tournamentSlug]/[entryId]/settings">, "params">;

async function Settings({ params }: Props) {
  const { tournamentSlug: slug, entryId } = await params;
  const access = await getEntryAccess(slug, entryId);
  if (!access.canManage) redirect(ROUTES.tournamentTeam(slug, access.entry.id));
  return <EntrySettings {...access} />;
}

export default function SettingsPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Settings params={params} />
    </Suspense>
  );
}
