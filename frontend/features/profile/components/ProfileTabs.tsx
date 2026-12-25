"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Trophy, User, type LucideIcon } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";

const TABS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Overview", href: ROUTES.profile.root, icon: LayoutGrid },
  { label: "Details", href: ROUTES.profile.personalDetail, icon: User },
  { label: "Sports", href: ROUTES.profile.sportsRoles, icon: Trophy },
];

/** Pill links to the profile's sections. */
export function ProfileTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Profile sections" className="bg-surface-container-low pt-gutter-lg">
      <div className="page-container overflow-x-auto">
        <ul className="inline-flex gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest p-1">
          {TABS.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="inline-flex h-10 items-center gap-gutter-xs rounded-full px-gutter-md type-label whitespace-nowrap text-on-surface-variant transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:bg-primary aria-[current=page]:text-on-primary"
              >
                <Icon className="hidden size-4.5 sm:block" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
