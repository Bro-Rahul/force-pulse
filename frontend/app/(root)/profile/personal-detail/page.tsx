import type { Metadata } from "next";
import { Suspense } from "react";
import { PersonalDetailCards } from "@/features/profile/components/personal-detail/PersonalDetailCards";
import { PersonalDetailSkeleton } from "@/features/profile/components/ProfileSkeletons";
import { getMyProfile } from "@/features/profile/data";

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
