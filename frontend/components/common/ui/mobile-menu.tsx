"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useId, useRef, useState } from "react";
import { HEADER_AUTH_COPY } from "@/constants/auth";
import { ICONS } from "@/constants/icons";
import type { NavLink } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { cn } from "@/utils/cn";
import { Avatar } from "./avatar";
import { Icon } from "./icon";
import { LogoMark } from "./logo";

type MobileMenuProps = {
  links: readonly NavLink[];
  /** href of the link to mark as current. */
  activeHref?: string;
};

/** Breakpoint at which the desktop nav takes over (Tailwind `md`). */
const DESKTOP_QUERY = "(width >= 48rem)";

/** Hamburger button plus slide-in navigation drawer, shown below `md`. */
export function MobileMenu({ links, activeHref }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const user = session?.accessToken ? session.user : null;
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // While open: lock page scroll, close on Escape, close when resized to desktop.
  useEffect(() => {
    if (!open) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  // Move focus into the drawer on open, and back to the toggle on close.
  useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (wasOpen.current) toggleRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className="md:hidden inline-flex items-center justify-center size-10 rounded text-on-surface hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-ring"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(true)}
      >
        <Icon name={ICONS.menu} />
      </button>

      <div
        className={cn(
          "md:hidden fixed inset-0 z-40",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        inert={!open}
      >
        {/* Backdrop */}
        <div
          aria-hidden
          onClick={close}
          className={cn(
            "absolute inset-0 bg-scrim/50 transition-opacity duration-surface-enter ease-surface-enter",
            open ? "opacity-100" : "opacity-0",
          )}
        />

        <div
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-label="Main menu"
          className={cn(
            "absolute inset-y-0 right-0 w-full max-w-sm flex flex-col bg-surface-container-lowest border-l border-outline-variant shadow-sm transition-transform duration-surface-enter ease-surface-enter",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="h-20 px-gutter-lg flex items-center justify-between gap-gutter-md border-b border-outline-variant">
            <Link
              href={ROUTES.HOME}
              onClick={close}
              className="flex items-center gap-gutter-sm rounded focus-ring"
            >
              <LogoMark />
              <span className="font-headline text-headline-md text-primary leading-none">
                {SITE.name}
              </span>
            </Link>
            <button
              ref={closeRef}
              type="button"
              className="inline-flex items-center justify-center size-10 rounded text-on-surface hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-ring"
              aria-label="Close menu"
              onClick={close}
            >
              <Icon name={ICONS.close} />
            </button>
          </div>

          <nav aria-label="Main navigation" className="flex-1 overflow-y-auto p-gutter-md">
            <ul className="flex flex-col gap-gutter-xs">
              {links.map(({ href, label }) => {
                const isActive = href === activeHref;
                return (
                  <li key={label}>
                    <Link
                      href={href}
                      onClick={close}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex items-center px-gutter-md py-3 rounded font-title text-title-md transition-colors duration-state-change ease-state-change focus-ring",
                        isActive
                          ? "bg-primary text-on-primary"
                          : "text-on-surface hover:bg-surface-container-low hover:text-primary",
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="p-gutter-lg flex flex-col gap-gutter-sm border-t border-outline-variant bg-surface-container-low">
            <button type="button" className="btn btn-primary w-full py-3" onClick={close}>
              <Icon name={ICONS.trophy} size={18} />
              Organise tournament
            </button>
            {user ? (
              <>
                <div className="flex items-center gap-gutter-sm py-gutter-xs">
                  <Avatar src={user.image} name={user.name ?? user.email} />
                  <span className="flex min-w-0 flex-col">
                    {user.name && (
                      <span className="font-label text-label-lg text-on-surface truncate">{user.name}</span>
                    )}
                    {user.email && (
                      <span className="font-body text-label-sm text-on-surface-variant truncate">{user.email}</span>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline w-full py-3"
                  onClick={() => {
                    close();
                    signOut({ callbackUrl: ROUTES.HOME });
                  }}
                >
                  <Icon name={ICONS.logout} size={18} />
                  {HEADER_AUTH_COPY.signOut}
                </button>
              </>
            ) : (
              <Link href={ROUTES.AUTH} className="btn btn-outline w-full py-3" onClick={close}>
                <Icon name={ICONS.login} size={18} />
                {HEADER_AUTH_COPY.signIn}
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
