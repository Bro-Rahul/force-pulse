import type { Metadata } from "next";
import { Suspense } from "react";
import { TeamsHub } from "@/components/teams/TeamsHub";
import { requireSessionUser } from "@/app/(root)/profile/data";
import { getMyTeams } from "./data";

export const metadata: Metadata = {
  title: "My teams · Force Pulse",
};

async function MyTeams() {
  const [user, teams] = await Promise.all([requireSessionUser(), getMyTeams()]);
  return <TeamsHub teams={teams} currentUserId={user.id} />;
}

export default function TeamsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading your teams…</p>
        </div>
      }
    >
      <MyTeams />
    </Suspense>
  );
}
