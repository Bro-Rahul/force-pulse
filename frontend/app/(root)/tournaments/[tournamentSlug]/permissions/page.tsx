import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { ROUTES } from "@/common/constants/routes";
import { ManageAccess } from "@/features/organise/components/manage/ManageAccess";
import { TabSkeleton } from "@/common/components/TabStates";
import { getTournamentAccess } from "@/features/tournaments/data";

export const metadata: Metadata = { title: "Permissions" };

type Props = Pick<PageProps<"/tournaments/[tournamentSlug]/permissions">, "params">;

/** Admins only, like its tab: anyone else goes to the matches. The backend checks this too. */
async function Permissions({ params }: Props) {
  const { tournamentSlug: slug } = await params;
  const { managers, userId } = await getTournamentAccess(slug);
  if (!managers || userId === null) redirect(ROUTES.tournamentDetail(slug));

  return (
    <SectionCard
      title="Tournament access"
      icon={ShieldCheck}
      description="Choose who can help run this tournament, and what they can do."
      badge={<CountBadge>{managers.length}</CountBadge>}
    >
      <ManageAccess slug={slug} managers={managers} currentUserId={userId} />
    </SectionCard>
  );
}

export default function PermissionsPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Permissions params={params} />
    </Suspense>
  );
}
