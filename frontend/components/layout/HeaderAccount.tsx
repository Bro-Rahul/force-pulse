import Link from "next/link";
import { getServerSession } from "next-auth/next";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { buttonVariants } from "@/components/ui/button";
import { UserAvatarSkeleton } from "@/components/common/UserAvatar";
import { ProfileAvatarLink } from "@/components/layout/ProfileAvatarLink";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { MobileNav } from "@/components/layout/MobileNav";
import { MAIN_NAV } from "@/constants/home";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { connection } from "next/server";

// Avatar shrinks a step below `sm` so the header fits a 360px screen.
const AVATAR_SIZE = "size-8 sm:size-10";

const ADMIN_ITEM = { label: "Admin", href: ROUTES.adminSportsRoles };

function OrganiseLink() {
  return (
    <Link href={ROUTES.organise} className={cn(buttonVariants(), "hidden sm:inline-flex")}>
      Organise tournament
    </Link>
  );
}

/** Shown while the session is read: CTA + skeletons where the avatar and sign-out go. */
export function HeaderAccountFallback() {
  return (
    <>
      <OrganiseLink />
      <UserAvatarSkeleton className={AVATAR_SIZE} />
      <MobileNav items={MAIN_NAV} />
    </>
  );
}

/**
 * Header actions that depend on the session (reads cookies, so render inside <Suspense>).
 * Signed out: "Sign in" + CTA. Signed in: CTA + avatar + sign-out icon (sm and up).
 */
export async function HeaderAccount({ current }: { current?: "login" }) {
  await connection();
  const session = await getServerSession(options);
  const user = session?.user;

  if (!user) {
    return (
      <>
        <Link
          href={ROUTES.login}
          aria-current={current === "login" ? "page" : undefined}
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "hidden text-primary aria-[current=page]:bg-surface-variant sm:inline-flex",
          )}
        >
          Sign in
        </Link>
        <OrganiseLink />
        <MobileNav items={MAIN_NAV} account={null} />
      </>
    );
  }

  const name = user.username || user.email;
  const isAdmin = user.userRole === "ADMIN";

  return (
    <>
      {isAdmin && (
        <Link href={ADMIN_ITEM.href} className={cn(buttonVariants({ variant: "ghost" }), "hidden text-primary lg:inline-flex")}>
          {ADMIN_ITEM.label}
        </Link>
      )}
      <OrganiseLink />
      <ProfileAvatarLink name={name} avatarUrl={user.avatarUrl} className={AVATAR_SIZE} />
      {/* Below `sm`, sign out lives at the bottom of the mobile menu instead. */}
      <SignOutButton className="hidden sm:inline-flex" />
      <MobileNav
        items={isAdmin ? [...MAIN_NAV, ADMIN_ITEM] : MAIN_NAV}
        account={{ name, email: user.email, avatarUrl: user.avatarUrl }}
      />
    </>
  );
}
