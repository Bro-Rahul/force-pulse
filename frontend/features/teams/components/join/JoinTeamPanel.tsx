import Link from "next/link";
import { getServerSession } from "next-auth";
import { TeamLogo } from "@/common/components/TeamLogo";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import { isBackendTokenExpired } from "@/common/lib/auth/backendToken";
import { options } from "@/common/lib/auth/options";
import type { ActionResult } from "@/common/types/ActionTypes";
import type { TeamPreviewType } from "@/features/teams/types/TeamApiTypes";
import { JoinTeamButton } from "./JoinTeamButton";

/** The centred card an invite link or team code opens. */
export function JoinTeamShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-container flex flex-1 items-center justify-center py-section">
      <div className="flex w-full max-w-110 flex-col items-center gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center shadow-card">
        {children}
      </div>
    </div>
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
    <>
      <TeamLogo name={team.teamName} logo={team.teamBanner} large />
      <h1 className="max-w-full type-headline-md wrap-break-word text-on-surface">Join {team.teamName}</h1>
      {team.sport && <span className="badge badge-sport">{SPORT_LABELS[team.sport]}</span>}
      <p className="type-body text-on-surface-variant">{children}</p>
      {signedIn ? (
        <JoinTeamButton teamName={team.teamName} joinAction={joinAction} joinedHref={joinedHref} />
      ) : (
        <>
          <Link href={ROUTES.login} className={buttonVariants({ variant: "secondary", size: "lg" })}>
            Sign in to join
          </Link>
          <p className="text-label-sm text-on-surface-variant">We&apos;ll bring you back here after you sign in.</p>
        </>
      )}
    </>
  );
}
