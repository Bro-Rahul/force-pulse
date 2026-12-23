import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireSessionUser } from "@/app/(root)/profile/data";
import { SportsRolesAdmin } from "@/components/admin/SportsRolesAdmin";
import { buildSportsRolesTree } from "@/lib/sportsRolesTree";
import { listAdminSportsRoles } from "@/repository/admin/sportsRoles.repo";

export const metadata: Metadata = { title: "Sports and roles · Admin · Force Pulse" };

async function SportsRoles() {
  const user = await requireSessionUser();
  if (user.userRole !== "ADMIN") notFound();
  return <SportsRolesAdmin tree={buildSportsRolesTree((await listAdminSportsRoles(user.token)) ?? [])} />;
}

/** Site admins only; everyone else gets the not-found page. */
export default function SportsRolesPage() {
  return (
    <div className="flex-1 bg-surface-container-low py-gutter-xl">
      <div className="page-container flex flex-col gap-gutter-lg">
        <Suspense fallback={<p className="type-body text-on-surface-variant">Loading…</p>}>
          <SportsRoles />
        </Suspense>
      </div>
    </div>
  );
}
