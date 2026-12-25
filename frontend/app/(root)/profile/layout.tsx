import { Suspense } from "react";
import { ProfileBanner, ProfileBannerSkeleton } from "@/features/profile/components/ProfileBanner";
import { ProfileTabs } from "@/features/profile/components/ProfileTabs";

export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  return (
    <>
      <Suspense fallback={<ProfileBannerSkeleton />}>
        <ProfileBanner />
      </Suspense>
      <ProfileTabs />
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-lg">{children}</div>
      </div>
    </>
  );
}
