import type { Metadata } from "next";
import { Suspense } from "react";
import { TabSkeleton } from "@/common/components/TabStates";
import { TournamentDetails } from "@/features/tournaments/components/details/TournamentDetails";
import { getTournament, getTournamentAccess } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Details" };

type Props = Pick<PageProps<"/tournaments/[tournamentSlug]/details">, "params">;

/** The same for everyone; those who may edit it also get a button to the edit page. */
async function Details({ params }: Props) {
  const { tournamentSlug: slug } = await params;
  const [tournament, { canEdit }] = await Promise.all([getTournament(slug), getTournamentAccess(slug)]);
  return <TournamentDetails tournament={tournament} canEdit={canEdit} />;
}

export default function DetailsPage({ params }: Props) {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <Suspense fallback={<TabSkeleton />}>
        <Details params={params} />
      </Suspense>
    </div>
  );
}
