import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ROUTES } from "@/common/constants/routes";

type Props = Pick<PageProps<"/watch/[tournamentSlug]/[matchId]">, "params">;

async function OpenTimeline({ params }: Props): Promise<never> {
  const { tournamentSlug, matchId } = await params;
  redirect(ROUTES.watchMatch(tournamentSlug, matchId));
}

/** A match opens on its timeline. */
export default function WatchPage({ params }: Props) {
  return (
    <Suspense>
      <OpenTimeline params={params} />
    </Suspense>
  );
}
