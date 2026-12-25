import { BadgeCheck } from "lucide-react";
import { BrandMark } from "@/common/components/layout/BrandMark";
import { getServerSession } from "next-auth";
import { options } from "@/common/lib/auth/options";
import { redirect } from "next/navigation";
import { ROUTES } from "@/common/constants/routes";
import { UserAvatar } from "@/common/components/UserAvatar";

/** Focused header for first-time setup — no app navigation. */
export async function OnboardingHeader() {
  const session = await getServerSession(options);
  if (!session?.user) redirect(ROUTES.login);

  return (
    <header className="border-b border-outline-variant bg-surface-container-lowest">
      <div className="page-container flex h-20 items-center justify-between gap-gutter-lg">
        <BrandMark tagline="First-Time Player Setup" />

        <div className="hidden items-center gap-gutter-sm rounded-full bg-surface-variant px-3 py-1.5 text-primary sm:flex">
          <UserAvatar name={session.user.username} src={session.user.avatarUrl} />
          <span className="text-label-sm">{session.user.email}</span>
          <BadgeCheck className="size-4 text-success" aria-label="Verified" />
        </div>
      </div>
    </header>
  );
}
