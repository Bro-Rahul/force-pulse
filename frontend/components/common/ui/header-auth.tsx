"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { HEADER_AUTH_COPY } from "@/constants/auth";
import { ICONS } from "@/constants/icons";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";
import { Avatar } from "./avatar";
import { Icon } from "./icon";
import { usePathname } from "next/navigation";


export function HeaderAuth() {
  const { data: session, status } = useSession();
  const path = usePathname();
  if (status === "loading") {
    return <span aria-hidden className="hidden md:block h-9 w-24 rounded bg-surface-container animate-pulse" />;
  }

  if (session?.accessToken) {
    const { name, email, image } = session.user;
    return (
      <div className="hidden md:flex items-center gap-gutter-sm">
        <Link
          href={ROUTES.PROFILE.PERSONAL_DETAILS}
          aria-label={HEADER_AUTH_COPY.viewProfile}
          title={name ?? email ?? HEADER_AUTH_COPY.viewProfile}
          className={cn(
            "inline-flex rounded-full focus-ring",
            path === ROUTES.PROFILE.PERSONAL_DETAILS && "ring-2 ring-primary ring-offset-2 ring-offset-surface-container-lowest",
          )}
        >
          <Avatar src={image} name={name ?? email} />
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: ROUTES.HOME })}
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
      href={ROUTES.AUTH}
      className={cn("btn btn-tertiary hidden md:inline-flex", path === ROUTES.AUTH && "bg-surface-variant")}
    >
      {HEADER_AUTH_COPY.signIn}
    </Link>
  );
}
