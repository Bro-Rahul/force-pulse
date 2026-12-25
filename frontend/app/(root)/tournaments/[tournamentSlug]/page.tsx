import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ROUTES } from "@/common/constants/routes";

type Props = Pick<PageProps<"/tournaments/[tournamentSlug]">, "params">;

async function OpenMatches({ params }: Props): Promise<never> {
  redirect(ROUTES.tournamentDetail((await params).tournamentSlug));
}

/** A tournament opens on its matches. */
export default function TournamentPage({ params }: Props) {
  return (
    <Suspense>
      <OpenMatches params={params} />
    </Suspense>
  );
}
