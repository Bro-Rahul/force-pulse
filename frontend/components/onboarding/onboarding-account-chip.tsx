"use client";

import { useSession } from "next-auth/react";
import { Avatar } from "@/components/common/ui/avatar";
import { Icon } from "@/components/common/ui/icon";
import { ICONS } from "@/constants/icons";

/** Pill with the signed-in Google account, shown in the onboarding header. */
export function OnboardingAccountChip() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span aria-hidden className="hidden sm:block h-9 w-56 rounded-full bg-surface-container animate-pulse" />;
  }
  if (!session?.user) return null;

  const { name, email, image } = session.user;
  return (
    <div className="hidden sm:flex items-center gap-gutter-sm min-w-0 max-w-72 px-3 py-1.5 rounded-full bg-surface-variant text-primary">
      <Avatar src={image} name={name ?? email} size="sm" className="size-6" />
      <span className="font-label text-label-sm truncate">{email ?? name}</span>
      <Icon name={ICONS.verified} size={16} className="text-success shrink-0" />
    </div>
  );
}
