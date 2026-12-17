import type { Metadata } from "next";
import { Suspense } from "react";
import { SportsRolesEditor } from "@/components/profile/SportsRolesEditor";
import { SportsRolesSkeleton } from "@/components/profile/ProfileSkeletons";
import { pickedFromIds } from "@/lib/sportsRolesTree";
import { getMySportsRoles, getSportsTree } from "../data";

export const metadata: Metadata = {
  title: "Sports roles · Profile · Force Pulse",
};

async function SportsRoles() {
  const [sports, mine] = await Promise.all([getSportsTree(), getMySportsRoles()]);
  const saved = pickedFromIds((mine ?? []).map((row) => row.id), sports);
  return <SportsRolesEditor sports={sports} saved={saved} />;
}

export default function SportsRolesPage() {
  return (
    <Suspense fallback={<SportsRolesSkeleton />}>
      <SportsRoles />
    </Suspense>
  );
}
