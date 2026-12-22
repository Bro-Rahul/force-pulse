import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { Suspense } from "react";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { JoinTeamButton } from "@/components/teams/JoinTeamButton";
import { TeamLogo } from "@/components/teams/TeamVisuals";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { SPORT_LABELS } from "@/constants/tournaments";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { roleLabel } from "@/lib/teams";
import { ApiError } from "@/repository/apiErrors";
import { getTeamInvite } from "@/repository/teams/teams.repo";

export const metadata: Metadata = {
  title: "Join a team · Force Pulse",
  robots: { index: false },
};

/** Per-request page with a dynamic token; see the team page for why it opts out. */
export const instant = false;

async function loadInvite(token: string) {
  try {
    return await getTeamInvite(token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

async function Invite({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const [invite, session] = await Promise.all([loadInvite(token), getServerSession(options)]);

  if (!invite) {
    return (
      <>
        <h1 className="type-headline-md text-on-surface">This invite link doesn&apos;t work</h1>
        <p className="type-body text-on-surface-variant">
          It may have been used already or replaced. Ask the team owner for a new one.
        </p>
        <Link href={ROUTES.teams.root} className={buttonVariants({ variant: "default" })}>
          My teams
        </Link>
      </>
    );
  }

  const signedIn = !!session?.user?.token && !isBackendTokenExpired(session.user.token);
  return (
    <>
      <TeamLogo name={invite.teamName} logo={invite.teamBanner} large />
      <h1 className="type-headline-md wrap-break-word text-on-surface">Join {invite.teamName}</h1>
      {invite.sport && <span className="badge badge-sport">{SPORT_LABELS[invite.sport]}</span>}
      <p className="type-body text-on-surface-variant">
        {invite.playerName ? `${invite.playerName}, you've been invited` : "You've been invited"}
        {invite.adminName && ` by ${invite.adminName}`}
        {invite.roleName && ` to play as ${roleLabel(invite.roleName)}`}.
      </p>
      {signedIn ? (
        <JoinTeamButton token={token} teamName={invite.teamName} />
      ) : (
        <>
          <Link href={ROUTES.login} className={buttonVariants({ variant: "secondary", size: "lg" })}>
            Sign in to join
          </Link>
          <p className="text-label-sm text-on-surface-variant">
            We&apos;ll bring you back here after you sign in.
          </p>
        </>
      )}
    </>
  );
}

/** Where an invite link lands. `proxy.ts` remembers it through sign-in and onboarding. */
export default function JoinTeamPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <div className="page-container flex flex-1 items-center justify-center py-section">
      <div className="flex w-full max-w-110 flex-col items-center gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center shadow-card">
        <Suspense fallback={<p className="type-body text-on-surface-variant">Loading your invite…</p>}>
          <Invite params={params} />
        </Suspense>
      </div>
    </div>
  );
}
