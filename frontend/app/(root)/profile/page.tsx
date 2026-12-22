import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileOverview } from "@/components/profile/ProfileOverview";
import { OverviewSkeleton } from "@/components/profile/ProfileSkeletons";
import { pickedFromIds } from "@/lib/sportsRolesTree";
import { getMyTeams, getMyTournaments } from "../teams/data";
import { getMyProfile, getMySportsRoles, getSportsTree, requireSessionUser } from "./data";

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
