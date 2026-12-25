import { MapPin } from "lucide-react";
import { getMyProfile, getMySportsRoles } from "@/features/profile/data";
import { getSportsTree, requireSessionUser } from "@/common/data";
import { getMyTeams, getMyTournaments } from "@/features/teams/data";
import { CoverCard, CoverStats } from "@/common/components/CoverCard";
import { UserAvatar } from "@/common/components/UserAvatar";
import { Skeleton } from "@/common/components/ui/skeleton";
import { placeOf } from "@/features/profile/services/profile.service";
import { pickedFromIds } from "@/common/services/sportsRoles.service";

const AVATAR = "size-24 border-4 border-surface-container-lowest shadow-card sm:size-28";

/** Player card: photo, name, place, and counts of sports, teams and tournaments. Render inside <Suspense>. */
export async function ProfileBanner() {
  const [user, profile, sports, mine, teams, tournaments] = await Promise.all([
    requireSessionUser(),
    getMyProfile(),
    getSportsTree(),
    getMySportsRoles(),
    getMyTeams(),
    getMyTournaments(),
  ]);
  const account = profile.accountDetails;
  const name = account?.username || user.username || user.email;
  const role = account?.userRole ?? user.userRole;
  const place = placeOf(profile);
  const stats = [
    { label: "Sports", value: pickedFromIds((mine ?? []).map((row) => row.id), sports).length },
    { label: "Teams", value: teams.length },
    { label: "Tournaments", value: tournaments.length },
  ];

  return (
    <CoverCard>
      <div className="flex min-w-0 flex-col items-center gap-gutter-md text-center sm:flex-row sm:text-left">
        <UserAvatar name={name} src={user.avatarUrl} className={AVATAR} />
        <div className="flex min-w-0 flex-col items-center gap-gutter-xs sm:items-start">
          <h1 className="type-headline-lg wrap-break-word text-on-surface">{name}</h1>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            {role && <span className="badge badge-gold capitalize">{role.toLowerCase()}</span>}
            {place && (
              <span className="flex items-center gap-gutter-xs type-body text-on-surface-variant">
                <MapPin className="size-4 shrink-0" aria-hidden />
                {place}
              </span>
            )}
          </div>
        </div>
      </div>
      <CoverStats stats={stats} />
    </CoverCard>
  );
}

export function ProfileBannerSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading profile">
      <CoverCard>
        <div className="flex flex-col items-center gap-gutter-md sm:flex-row">
          <Skeleton className="size-24 shrink-0 rounded-full motion-reduce:animate-none sm:size-28" />
          <div className="flex flex-col items-center gap-gutter-sm sm:items-start">
            <Skeleton className="h-9 w-56 max-w-[60vw] motion-reduce:animate-none" />
            <Skeleton className="h-5 w-40 motion-reduce:animate-none" />
          </div>
        </div>
        <Skeleton className="h-20 w-full rounded-xl motion-reduce:animate-none md:w-72" />
      </CoverCard>
    </div>
  );
}
