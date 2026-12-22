import type { Metadata } from "next";
import { Suspense } from "react";
import { getMyProfile, requireSessionUser } from "@/app/(root)/profile/data";
import { OrganiseHub } from "@/components/tournaments/OrganiseHub";
import { todayInIndia } from "@/lib/tournaments";
import { getManagedTournaments } from "./data";

export const metadata: Metadata = {
  title: "Organise a tournament · Force Pulse",
};

async function Organise() {
  const [user, profile, tournaments] = await Promise.all([
    requireSessionUser(),
    getMyProfile(),
    getManagedTournaments(),
  ]);
  const organiser = {
    name: profile.accountDetails?.username ?? user.username ?? "",
    // Profiles store numbers with or without +91, spaces and dashes.
    phone: (profile.accountDetails?.phoneNumber ?? "").replace(/\D/g, "").slice(-10),
  };
  return <OrganiseHub tournaments={tournaments} today={todayInIndia()} organiser={organiser} />;
}

export default function OrganisePage() {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading your tournaments…</p>
        </div>
      }
    >
      <Organise />
    </Suspense>
  );
}
