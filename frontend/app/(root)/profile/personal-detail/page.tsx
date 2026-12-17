import type { Metadata } from "next";
import { Suspense } from "react";
import { PersonalDetailCards } from "@/components/profile/PersonalDetailCards";
import { PersonalDetailSkeleton } from "@/components/profile/ProfileSkeletons";
import { getMyProfile } from "../data";

export const metadata: Metadata = {
  title: "Personal details · Profile · Force Pulse",
};

async function PersonalDetail() {
  const profile = await getMyProfile();
  return <PersonalDetailCards profile={profile} />;
}

export default function PersonalDetailPage() {
  return (
    <Suspense fallback={<PersonalDetailSkeleton />}>
      <PersonalDetail />
    </Suspense>
  );
}
