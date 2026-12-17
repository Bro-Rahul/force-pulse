"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BrandMark } from "@/components/layout/BrandMark";
import { ROUTES } from "@/constants/routes";
import { isActiveLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@base-ui/react";
import { UserAvatar } from "@/components/common/UserAvatar";
import { SignOutButton } from "@/components/auth/SignOutButton";

type NavItem = { label: string; href: string };

type MobileNavAccount = { name: string; email: string; avatarUrl?: string | null };

/**
 * Small-screen menu: a right-side drawer built on the native HTML Popover API.
 * Open/close, Esc, click-on-backdrop and aria-expanded all work without JavaScript,
 * so the drawer opens even before React hydrates. JS only closes it after a link is tapped.
 */
export function MobileNav({
  items,
  account,
}: {
  items: readonly NavItem[];
  /** Signed-in user, `null` when signed out, `undefined` while the session is loading. */
  account?: MobileNavAccount | null;
}) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLElement>(null);
  const close = () => drawerRef.current?.hidePopover();

  return (
    <div className="lg:hidden">
      <Button
        popoverTarget="mobile-nav"
        popoverTargetAction="show"
        aria-label="Open menu"
        className={cn(buttonVariants({ variant: "outline", size: "icon" }), "size-9 rounded-full sm:size-10")}
      >
        <Menu aria-hidden />
      </Button>

      <aside
        ref={drawerRef}
        id="mobile-nav"
        popover="auto"
        aria-label="Menu"
        className={cn(
          // reset UA popover styles → full-height panel pinned to the right
          "fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-80 max-w-[85vw] border-0 border-l border-outline-variant p-0",
          "flex-col bg-surface-container-lowest text-on-surface shadow-card-hover open:flex",
          // slide in from the right (240ms, surface-enter easing); backdrop fades in
          "translate-x-full transition-[translate,display,overlay] transition-discrete duration-[240ms] ease-surface-enter open:translate-x-0 starting:open:translate-x-full",
          "backdrop:bg-inverse-surface/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-[240ms] open:backdrop:bg-inverse-surface/50 starting:open:backdrop:bg-inverse-surface/0",
          "motion-reduce:transition-none motion-reduce:backdrop:transition-none",
        )}
      >
        <div className="flex h-20 shrink-0 items-center justify-between gap-gutter-sm border-b border-outline-variant px-gutter-md">
          <BrandMark showTagline={false} />
          <button
            type="button"
            popoverTarget="mobile-nav"
            popoverTargetAction="hide"
            aria-label="Close menu"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full")}
          >
            <X aria-hidden />
          </button>
        </div>

        <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-gutter-sm py-gutter-md">
          <ul className="flex flex-col gap-gutter-xs">
            {items.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={isActiveLink(item.href, pathname) ? "page" : undefined}
                  className="block rounded-lg px-gutter-md py-3 type-title-md text-on-surface transition-state hover:bg-surface-container-low hover:text-primary aria-[current=page]:bg-surface-variant aria-[current=page]:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 flex-col gap-gutter-sm border-t border-outline-variant bg-surface-container-low p-gutter-md pb-[max(--spacing(4),env(safe-area-inset-bottom))]">
          {account && (
            <Link
              href={ROUTES.profile.personalDetail}
              onClick={close}
              aria-label={`Your profile: ${account.name}`}
              aria-current={isActiveLink(ROUTES.profile.root, pathname) ? "page" : undefined}
              className="aria-[current=page]:bg-surface-variant -mx-gutter-xs flex min-w-0 items-center gap-gutter-sm rounded-lg p-gutter-xs transition-state hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
            >
              <UserAvatar name={account.name} src={account.avatarUrl} size="lg" />
              <div className="min-w-0">
                <p className="truncate type-title-md text-on-surface">{account.name}</p>
                <p className="truncate text-label-sm text-on-surface-variant">{account.email}</p>
              </div>
            </Link>
          )}
          <Link
            href={ROUTES.login}
            onClick={close}
            className={cn(buttonVariants({ size: "lg" }), "w-full")}
          >
            Organise tournament
          </Link>
          {account === null && (
            <Link
              href={ROUTES.login}
              onClick={close}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}
            >
              Sign in
            </Link>
          )}
          {account && <SignOutButton variant="full" />}
        </div>
      </aside>
    </div>
  );
}
