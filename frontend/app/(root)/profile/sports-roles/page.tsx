import type { Metadata } from "next";
import { Suspense } from "react";
import { Medal } from "lucide-react";
import { ProfileSectionCard } from "@/features/profile/components/ProfileSectionCard";
import { SportsRolesEditor } from "@/features/profile/components/sports-roles/SportsRolesEditor";
import { SportsRolesSkeleton } from "@/features/profile/components/ProfileSkeletons";
import { pickedFromIds } from "@/common/services/sportsRoles.service";
import { getMySportsRoles } from "@/features/profile/data";
import { getSportsTree } from "@/common/data";

export const metadata: Metadata = {
  title: "Sports roles · Profile · Force Pulse",
};

async function SportsRoles() {
  const [sports, mine] = await Promise.all([getSportsTree(), getMySportsRoles()]);
  const saved = pickedFromIds((mine ?? []).map((row) => row.id), sports);
  return (
    <ProfileSectionCard
      title="Sports & playing roles"
      icon={Medal}
      description="Organisers use these to place you in the right tournaments and auction pools"
    >
      <SportsRolesEditor sports={sports} saved={saved} />
    </ProfileSectionCard>
  );
}

export default function SportsRolesPage() {
  return (
    <Suspense fallback={<SportsRolesSkeleton />}>
      <SportsRoles />
    </Suspense>
  );
}
