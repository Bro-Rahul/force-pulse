import Link from "next/link";
import { getServerSession } from "next-auth";
import { KeyRound, Users } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TeamLogo } from "@/common/components/TeamLogo";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import { isBackendTokenExpired } from "@/common/lib/auth/backendToken";
import { options } from "@/common/lib/auth/options";
import { cn } from "@/common/lib/utils";
import type { ActionResult } from "@/common/types/ActionTypes";
import type { TeamPreviewType } from "@/features/teams/types/TeamApiTypes";
import { JoinTeamButton } from "./JoinTeamButton";

type JoinTeamShellProps = { title: string; description: string; children: React.ReactNode };

/** The page an invite link or team code opens: the green header band, then its card. */
export function JoinTeamShell({ title, description, children }: JoinTeamShellProps) {
  return (
    <>
      <section aria-labelledby="join-heading" className="border-b border-primary-container bg-primary text-on-primary">
        <div className="page-container flex flex-col gap-gutter-xs py-gutter-xl">
          <span className="badge badge-gold gap-1.5 self-start">
            <KeyRound className="size-3.5" aria-hidden />
            Join with a code
          </span>
          <h1 id="join-heading" className="type-headline-lg text-on-primary">
            {title}
          </h1>
          <p className="max-w-prose type-body text-on-primary/80">{description}</p>
        </div>
      </section>
      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container">{children}</div>
      </div>
    </>
  );
}

type JoinTeamPanelProps = {
  team: Pick<TeamPreviewType, "teamName" | "teamBanner" | "sport">;
  /** Bound Server Action that adds the visitor to the team. */
  joinAction: () => Promise<ActionResult>;
  /** The team's page, to open afterwards. */
  joinedHref: string;
  /** Who invited them, or whose code it is. */
  children: React.ReactNode;
};

/** The team, with a button to join it or to sign in first. Reads the session, so render it inside <Suspense>. */
export async function JoinTeamPanel({ team, joinAction, joinedHref, children }: JoinTeamPanelProps) {
  const session = await getServerSession(options);
  const signedIn = !!session?.user?.token && !isBackendTokenExpired(session.user.token);

  return (
    <SectionCard
      tinted
      title={`Join ${team.teamName}`}
      icon={Users}
      description="Check that this is the right team before you join"
      badge={team.sport && <span className="badge badge-gold">{SPORT_LABELS[team.sport]}</span>}
    >
      <div className="flex flex-col gap-gutter-lg p-gutter-lg md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-gutter-md">
          <TeamLogo name={team.teamName} logo={team.teamBanner} />
          <div className="min-w-0">
            <p className="type-title-md wrap-break-word text-on-surface">{team.teamName}</p>
            <p className="max-w-prose type-body text-on-surface-variant">{children}</p>
          </div>
        </div>
        {signedIn ? (
          <JoinTeamButton teamName={team.teamName} joinAction={joinAction} joinedHref={joinedHref} />
        ) : (
          <div className="flex shrink-0 flex-col gap-gutter-xs md:items-center">
            <Link href={ROUTES.login} className={cn(buttonVariants(), "h-11 md:px-gutter-xl")}>
              Sign in to join
            </Link>
            <p className="text-label-sm text-on-surface-variant">We&apos;ll bring you back here after you sign in.</p>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
