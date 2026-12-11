import Link from "next/link";
import { HEADER_NAV_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { cn } from "@/utils/cn";
import { LogoMark } from "./logo";
import { MobileMenu } from "./mobile-menu";

type SiteHeaderProps = {
  /** href of the nav link to mark as current. */
  activeHref?: string;
};

export function SiteHeader({ activeHref = ROUTES.home }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
      <div className="container-page h-20 flex items-center justify-between gap-gutter-lg">
        <Link href={ROUTES.home} className="flex items-center gap-gutter-sm shrink-0 rounded focus-ring">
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

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-gutter-lg">
          {HEADER_NAV_LINKS.map(({ href, label }) => {
            const isActive = href === activeHref;
            return (
              <Link
                key={label}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "font-label text-label-lg py-1 border-b-2 transition-colors duration-state-change ease-state-change focus-ring",
                  isActive
                    ? "text-primary border-primary"
                    : "text-on-surface-variant border-transparent hover:text-primary",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <Link
            href={ROUTES.auth}
            aria-current={activeHref === ROUTES.auth ? "page" : undefined}
            className={cn(
              "btn btn-tertiary hidden md:inline-flex",
              activeHref === ROUTES.auth && "bg-surface-variant",
            )}
          >
            Sign in
          </Link>
          <button type="button" className="btn btn-primary hidden sm:inline-flex">
            Organise tournament
          </button>
          <MobileMenu links={HEADER_NAV_LINKS} activeHref={activeHref} />
        </div>
      </div>
    </header>
  );
}
