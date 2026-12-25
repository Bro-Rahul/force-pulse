import type { UserProfileType } from "@/features/profile/types/UserProfileType";

/** "Mumbai, Maharashtra". Drops a comma typed at the end of either part. */
export const placeOf = ({ locationDetail }: UserProfileType) =>
  [locationDetail?.city, locationDetail?.state]
    .map((part) => part?.trim().replace(/,+$/, ""))
    .filter(Boolean)
    .join(", ");
