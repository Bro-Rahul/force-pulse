import { Link2 } from "lucide-react";
import { DetailItem } from "@/features/profile/components/ProfileSectionCard";
import type { UserProfileType } from "@/features/profile/types/UserProfileType";
import { AccountCard } from "./AccountCard";
import { GuardianCard } from "./GuardianCard";
import { LocationCard } from "./LocationCard";

/** The three Stitch "Personal details" cards: account, location and guardian contact, each editable on its own. */
export function PersonalDetailCards({ profile }: { profile: UserProfileType }) {
  const { accountDetails: account, locationDetail: location } = profile;

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <AccountCard username={account?.username ?? ""} phoneNumber={account?.phoneNumber ?? ""}>
        <dl className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <DetailItem label="Username" value={account?.username} />
          <DetailItem label="Gender" value={account?.gender && <span className="capitalize">{account.gender.toLowerCase()}</span>} />
          <div className="flex min-w-0 flex-col gap-0.5 sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <dt className="text-label-sm text-on-surface-variant">Email (Google account)</dt>
            <dd className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="min-w-0 break-all type-body font-medium text-on-surface">{account?.email}</span>
              <span className="badge badge-sport gap-1">
                <Link2 className="size-3.5" aria-hidden />
                Google linked
              </span>
            </dd>
          </div>
          <DetailItem label="User role" value={account?.userRole && <span className="text-primary">{account.userRole}</span>} mono />
          <DetailItem label="Phone number" value={account?.phoneNumber} mono />
        </dl>
      </AccountCard>
      <LocationCard city={location?.city ?? ""} state={location?.state ?? ""} pincode={location?.pinCode ?? ""}>
        <dl className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3">
          <DetailItem label="City" value={location?.city} />
          <DetailItem label="State" value={location?.state} />
          <DetailItem label="Pincode" value={location?.pinCode} mono />
        </dl>
      </LocationCard>
      <GuardianCard guardianContact={profile.guardianContact ?? ""}>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <dl>
            <DetailItem label="Emergency / guardian phone" value={profile.guardianContact} mono />
          </dl>
          <span className="badge bg-surface-container text-on-surface-variant">Required for players under 18</span>
        </div>
      </GuardianCard>
    </div>
  );
}
