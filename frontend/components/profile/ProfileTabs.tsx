"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trophy, User, type LucideIcon } from "lucide-react";
import { ROUTES } from "@/constants/routes";

const TABS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Personal details", href: ROUTES.profile.personalDetail, icon: User },
  { label: "Sports roles", href: ROUTES.profile.sportsRoles, icon: Trophy },
];

/** Section links under the profile banner. The current page gets the primary underline. */
export function ProfileTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Profile sections" className="border-b border-outline-variant bg-surface-container-lowest">
      <div className="page-container flex items-center gap-gutter-lg overflow-x-auto">
        {TABS.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="inline-flex shrink-0 items-center gap-gutter-xs border-b-2 border-transparent py-4 type-label text-on-surface-variant transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
          >
            <Icon className="size-4.5" aria-hidden />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
