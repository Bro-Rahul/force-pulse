import { Mail, Phone } from "lucide-react";
import { getMyProfile, requireSessionUser } from "@/app/(root)/profile/data";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Skeleton } from "@/components/ui/skeleton";

const AVATAR = "size-20 border-2 border-secondary-container sm:size-24";

/** Forest-green profile header (Stitch "Player Profile Header Banner"). Reads the session, so render inside <Suspense>. */
export async function ProfileBanner() {
  const [user, profile] = await Promise.all([requireSessionUser(), getMyProfile()]);
  const account = profile.accountDetails;
  const location = profile.locationDetail;
  const name = account?.username || user.username || user.email;
  const role = account?.userRole ?? user.userRole;
  const place = [location?.city, location?.state].filter(Boolean).join(", ");
  const email = account?.email || user.email;
  const phone = account?.phoneNumber;

  return (
    <section aria-label="Player profile" className="border-b border-primary-container bg-primary text-on-primary">
      <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
        <div className="flex min-w-0 items-center gap-gutter-md sm:gap-gutter-lg">
          <UserAvatar name={name} src={user.avatarUrl} size="lg" className={AVATAR} />
          <div className="flex min-w-0 flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="type-headline-lg break-words text-on-primary">{name}</h1>
              {role && <span className="badge badge-gold">{role}</span>}
            </div>
            {place && <p className="type-body text-on-primary/80">{place}</p>}
          </div>
        </div>

        <dl className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container">
          <div className="flex min-w-0 flex-col">
            <dt className="flex items-center gap-1 text-label-sm text-on-primary-container/80">
              <Mail className="size-3.5" aria-hidden />
              Email
            </dt>
            <dd className="truncate type-mono">{email}</dd>
          </div>
          <div className="hidden h-8 w-px bg-inverse-primary/25 sm:block" aria-hidden />
          <div className="flex flex-col">
            <dt className="flex items-center gap-1 text-label-sm text-on-primary-container/80">
              <Phone className="size-3.5" aria-hidden />
              Phone
            </dt>
            <dd className="type-mono">{phone || "Not added"}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export function ProfileBannerSkeleton() {
  return (
    <section
      role="status"
      aria-busy="true"
      aria-label="Loading profile"
      className="border-b border-primary-container bg-primary text-on-primary"
    >
      <span className="sr-only">Loading your profile…</span>
      <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
        <div className="flex items-center gap-gutter-md sm:gap-gutter-lg">
          <Skeleton className="size-20 shrink-0 rounded-full bg-primary-container motion-reduce:animate-none sm:size-24" />
          <div className="flex flex-col gap-gutter-sm">
            <Skeleton className="h-9 w-56 max-w-[50vw] bg-primary-container motion-reduce:animate-none" />
            <Skeleton className="h-5 w-40 bg-primary-container motion-reduce:animate-none" />
          </div>
        </div>
        <Skeleton className="h-18 w-full rounded-xl bg-primary-container motion-reduce:animate-none md:w-80" />
      </div>
    </section>
  );
}
