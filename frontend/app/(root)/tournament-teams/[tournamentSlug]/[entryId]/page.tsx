import { redirect } from "next/navigation";
import { Suspense } from "react";

type Props = Pick<PageProps<"/tournament-teams/[tournamentSlug]/[entryId]">, "params">;

async function OpenSquad({ params }: Props): Promise<never> {
  const { tournamentSlug, entryId } = await params;
  redirect(`/tournament-teams/${tournamentSlug}/${entryId}/squad`);
}

/** A tournament team opens on its squad. */
export default function TournamentTeamPage({ params }: Props) {
  return (
    <Suspense>
      <OpenSquad params={params} />
    </Suspense>
  );
}
