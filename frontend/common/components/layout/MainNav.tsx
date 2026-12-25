"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActiveLink } from "@/common/lib/navigation";

type NavItem = { label: string; href: string };

/** Desktop header links; the link for the current page gets the primary underline. */
export function MainNav({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="hidden items-center gap-gutter-lg whitespace-nowrap xl:flex">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={isActiveLink(item.href, pathname) ? "page" : undefined}
          className="border-b-2 border-transparent py-1 type-label text-on-surface-variant transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
