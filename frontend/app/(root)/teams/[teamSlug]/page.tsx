import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ROUTES } from "@/common/constants/routes";

type Props = Pick<PageProps<"/teams/[teamSlug]">, "params">;

async function OpenMembers({ params }: Props): Promise<never> {
  redirect(ROUTES.teams.detail((await params).teamSlug));
}

/** A team opens on its members. */
export default function TeamPage({ params }: Props) {
  return (
    <Suspense>
      <OpenMembers params={params} />
    </Suspense>
  );
}
