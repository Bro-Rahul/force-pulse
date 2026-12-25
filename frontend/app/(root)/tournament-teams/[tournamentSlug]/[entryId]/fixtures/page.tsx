import type { Metadata } from "next";
import { Suspense } from "react";
import { TabSkeleton } from "@/common/components/TabStates";
import { EntryFixtures } from "@/features/tournaments/components/team/EntryFixtures";
import { getEntryAccess } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Fixtures" };

type Props = Pick<PageProps<"/tournament-teams/[tournamentSlug]/[entryId]/fixtures">, "params">;

async function Fixtures({ params }: Props) {
  const { tournamentSlug: slug, entryId } = await params;
  return <EntryFixtures {...await getEntryAccess(slug, entryId)} />;
}

export default function FixturesPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Fixtures params={params} />
    </Suspense>
  );
}
