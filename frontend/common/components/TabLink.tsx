"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

type TabLinkProps = { tab: string; href: string; children: React.ReactNode };

/** One tab, for a page in the layout's `tab` folder. Shows when it's open. */
export function TabLink({ tab, href, children }: TabLinkProps) {
  const active = useSelectedLayoutSegment() === tab;

  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className="group inline-flex shrink-0 items-center gap-gutter-sm rounded-lg px-gutter-md py-2 type-label whitespace-nowrap text-on-surface transition-state hover:bg-surface-container-low focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=page]:bg-primary aria-[current=page]:text-on-primary"
    >
      {children}
    </Link>
  );
}
