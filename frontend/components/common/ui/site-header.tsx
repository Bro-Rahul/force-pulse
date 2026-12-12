import Link from "next/link";
import { HEADER_NAV_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { HeaderAuth } from "./header-auth";
import { LogoMark } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { Button } from "./button";
import Navlinks from "./Navlinks";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
      <div className="container-page h-20 flex items-center justify-between gap-gutter-lg">
        <Link href={ROUTES.HOME} className="flex items-center gap-gutter-sm shrink-0 rounded focus-ring">
          <LogoMark />
          <span className="flex flex-col">
            <span className="font-headline text-headline-md text-primary leading-none">
              {SITE.name}
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              {SITE.subtitle}
            </span>
          </span>
        </Link>

        <Navlinks links={HEADER_NAV_LINKS} />

        <div className="flex items-center gap-gutter-sm shrink-0">
          <Button className="btn btn-primary hidden sm:inline-flex">
            Organise tournament
          </Button>
          <HeaderAuth />
          <MobileMenu links={HEADER_NAV_LINKS} />
        </div>
      </div>
    </header>
  );
}
