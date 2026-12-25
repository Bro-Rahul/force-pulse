import { Suspense } from "react";
import { BrandMark } from "./BrandMark";
import { MainNav } from "./MainNav";
import { MAIN_NAV } from "@/common/constants/navigation";
import { HeaderAccount, HeaderAccountFallback } from "./HeaderAccount";


type SiteHeaderProps = {
  /** Highlights the "Sign in" button on the login page. Nav links highlight themselves from the URL. */
  current?: "login";
};

export function SiteHeader({ current }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-container-lowest">
      <div className="page-container flex h-16 items-center justify-between gap-gutter-sm sm:h-20 sm:gap-gutter-lg">
        <BrandMark />

        <MainNav items={MAIN_NAV} />

        <div className="flex shrink-0 items-center gap-gutter-xs sm:gap-gutter-sm">
          <Suspense fallback={<HeaderAccountFallback />}>
            <HeaderAccount current={current} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
