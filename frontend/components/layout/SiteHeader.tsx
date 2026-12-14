import { Suspense } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";
import { MAIN_NAV } from "@/constants/home";
import { HeaderAccount, HeaderAccountFallback } from "@/components/layout/HeaderAccount";


type SiteHeaderProps = {
  /** Which header item is the current page. */
  current?: "home" | "login";
};

export function SiteHeader({ current = "home" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-container-lowest">
      <div className="page-container flex h-16 items-center justify-between gap-gutter-sm sm:h-20 sm:gap-gutter-lg">
        <BrandMark />

        <nav aria-label="Main navigation" className="hidden items-center gap-gutter-lg lg:flex">
          {MAIN_NAV.map((item, i) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={current === "home" && i === 0 ? "page" : undefined}
              className="border-b-2 border-transparent py-1 type-label text-on-surface-variant transition-state hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-gutter-xs sm:gap-gutter-sm">
          <Suspense fallback={<HeaderAccountFallback />}>
            <HeaderAccount current={current} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
