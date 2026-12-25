import type { Metadata } from "next";
import { Suspense } from "react";
import { TabSkeleton } from "@/common/components/TabStates";
import { getSportsTree } from "@/common/data";
import { roleOptions } from "@/features/teams/services/teams.service";
import { EntrySquad } from "@/features/tournaments/components/team/EntrySquad";
import { getEntryAccess } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Squad" };

type Props = Pick<PageProps<"/tournament-teams/[tournamentSlug]/[entryId]/squad">, "params">;

async function Squad({ params }: Props) {
  const { tournamentSlug: slug, entryId } = await params;
  const [access, tree] = await Promise.all([getEntryAccess(slug, entryId), getSportsTree()]);
  return <EntrySquad {...access} roles={roleOptions(tree, access.entry.sport)} />;
}

export default function SquadPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Squad params={params} />
    </Suspense>
  );
}
