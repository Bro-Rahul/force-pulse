import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { nullIfNotFound } from "@/common/repository/apiErrors";
import { roleLabel } from "@/common/services/text.service";
import { joinTeamAction } from "@/features/teams/actions";
import { JoinTeamPanel, JoinTeamShell } from "@/features/teams/components/join/JoinTeamPanel";
import { getTeamInvite } from "@/features/teams/repository/teams.repo";

export const metadata: Metadata = {
  title: "Join a team · Force Pulse",
  robots: { index: false },
};

/** Per-request page with a dynamic token; see the team page for why it opts out. */
export const instant = false;

async function Invite({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const invite = await getTeamInvite(token).catch(nullIfNotFound);

  if (!invite) {
    return (
      <>
        <h1 className="type-headline-md text-on-surface">This invite link doesn&apos;t work</h1>
        <p className="type-body text-on-surface-variant">
          It may have been used already or replaced. Ask the team admin for a new one.
        </p>
        <Link href={ROUTES.teams.root} className={buttonVariants({ variant: "default" })}>
          My teams
        </Link>
      </>
    );
  }

  return (
    <JoinTeamPanel team={invite} joinAction={joinTeamAction.bind(null, token)} joinedHref={ROUTES.teams.detail(invite.slug)}>
      {invite.playerName ? `${invite.playerName}, you've been invited` : "You've been invited"}
      {invite.adminName && ` by ${invite.adminName}`}
      {invite.roleName && ` to play as ${roleLabel(invite.roleName)}`}.
    </JoinTeamPanel>
  );
}

/** Where one player's own invite link lands. `proxy.ts` remembers it through sign-in and onboarding. */
export default function JoinTeamPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <JoinTeamShell>
      <Suspense fallback={<p className="type-body text-on-surface-variant">Loading your invite…</p>}>
        <Invite params={params} />
      </Suspense>
    </JoinTeamShell>
  );
}
