import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { KeyRound } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { pluralise } from "@/common/services/text.service";
import { EditTeamForm } from "@/features/teams/components/profile/EditTeamForm";
import { DeleteTeam } from "@/features/teams/components/settings/DeleteTeam";
import { TransferTeam } from "@/features/teams/components/settings/TransferTeam";
import { getTeamAccess } from "@/features/teams/data";

export const metadata: Metadata = { title: "Settings" };

type Props = Pick<PageProps<"/teams/[teamSlug]/settings">, "params">;

async function TeamSettings({ params }: Props) {
  const { user, team, isAdmin } = await getTeamAccess((await params).teamSlug);
  if (!isAdmin) redirect(ROUTES.teams.detail(team.slug));
  return (
    <>
      <EditTeamForm team={team} />
      <SectionCard
        tinted
        title="Change team admin"
        icon={KeyRound}
        description="You'll stay in the team, but only the new team admin can manage it"
      >
        <TransferTeam teamId={team.teamId} members={team.teamPlayers.filter((player) => player.id !== user.id)} />
      </SectionCard>
      <DeleteTeam
        teamId={team.teamId}
        name={team.teamName}
        contents={`${pluralise(team.teamPlayers.length, "player")} and ${pluralise(team.invitedPlayers.length, "pending invite")}`}
      />
    </>
  );
}

export default function SettingsPage({ params }: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <TeamSettings params={params} />
    </Suspense>
  );
}
