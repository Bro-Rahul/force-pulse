import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileOverview } from "@/features/profile/components/overview/ProfileOverview";
import { OverviewSkeleton } from "@/features/profile/components/ProfileSkeletons";
import { pickedFromIds } from "@/common/services/sportsRoles.service";
import { getMyTeams, getMyTournaments } from "@/features/teams/data";
import { getMyProfile, getMySportsRoles } from "@/features/profile/data";
import { getSportsTree, requireSessionUser } from "@/common/data";

export const metadata: Metadata = {
  title: "My profile · Force Pulse",
};

async function Overview() {
  const [user, profile, sports, mine, teams, tournaments] = await Promise.all([
    requireSessionUser(),
    getMyProfile(),
    getSportsTree(),
    getMySportsRoles(),
    getMyTeams(),
    getMyTournaments(),
  ]);
  return (
    <ProfileOverview
      userId={user.id}
      profile={profile}
      sports={sports}
      picked={pickedFromIds((mine ?? []).map((row) => row.id), sports)}
      teams={teams}
      tournaments={tournaments}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Overview />
    </Suspense>
  );
}
