"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ROUTES } from "@/constants/routes";
import { isActiveLink } from "@/lib/navigation";

/** Header avatar linking to the profile. Gets a primary ring while you are on a profile page. */
export function ProfileAvatarLink({ name, avatarUrl, className }: { name: string; avatarUrl?: string | null; className?: string }) {
  const pathname = usePathname();

  return (
    <Link
      href={ROUTES.profile.personalDetail}
      aria-label="Your profile"
      aria-current={isActiveLink(ROUTES.profile.root, pathname) ? "page" : undefined}
      className="shrink-0 rounded-full ring-offset-2 ring-offset-surface-container-lowest transition-state hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-[current=page]:ring-2 aria-[current=page]:ring-primary"
    >
      <UserAvatar name={name} src={avatarUrl} size="lg" className={className} />
    </Link>
  );
}
