"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { HEADER_AUTH_COPY } from "@/constants/auth";
import { ICONS } from "@/constants/icons";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";
import { Icon } from "./icon";

type HeaderAuthProps = {
  /** True when the sign-in page is the current page. */
  isAuthPage?: boolean;
};

/** "Sign in" link, or the signed-in user's name and a sign-out button. */
export function HeaderAuth({ isAuthPage = false }: HeaderAuthProps) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span aria-hidden className="hidden md:block h-9 w-24 rounded bg-surface-container animate-pulse" />;
  }

  if (session?.accessToken) {
    return (
      <div className="hidden md:flex items-center gap-gutter-sm">
        <span className="font-label text-label-lg text-on-surface max-w-40 truncate">
          {session.user.name ?? session.user.email}
        </span>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: ROUTES.home })}
          className="btn btn-tertiary"
        >
          <Icon name={ICONS.logout} size={20} />
          {HEADER_AUTH_COPY.signOut}
        </button>
      </div>
    );
  }

  return (
    <Link
      href={ROUTES.auth}
      aria-current={isAuthPage ? "page" : undefined}
      className={cn("btn btn-tertiary hidden md:inline-flex", isAuthPage && "bg-surface-variant")}
    >
      {HEADER_AUTH_COPY.signIn}
    </Link>
  );
}
