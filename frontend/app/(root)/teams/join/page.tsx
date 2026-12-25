import type { Metadata } from "next";
import { Suspense } from "react";
import { KeyRound } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { nullIfNotFound } from "@/common/repository/apiErrors";
import { joinTeamByCodeAction } from "@/features/teams/actions";
import { JoinTeamPanel, JoinTeamShell } from "@/features/teams/components/join/JoinTeamPanel";
import { TeamCodeForm } from "@/features/teams/components/join/TeamCodeForm";
import { getTeamByCode } from "@/features/teams/repository/teams.repo";

export const metadata: Metadata = {
  title: "Join a team · Force Pulse",
  robots: { index: false },
};

async function TeamForCode({ searchParams }: Pick<PageProps<"/teams/join">, "searchParams">) {
  const { code } = await searchParams;
  const teamCode = typeof code === "string" ? code.trim() : "";
  const team = teamCode ? await getTeamByCode(teamCode).catch(nullIfNotFound) : null;

  if (!team) {
    return (
      <>
        <span className="flex size-14 items-center justify-center rounded-xl bg-primary text-secondary-container">
          <KeyRound className="size-6" aria-hidden />
        </span>
        <h1 className="type-headline-md text-on-surface">Join a team</h1>
        <p className="type-body text-on-surface-variant">
          Enter the team code your team admin shared with you.
        </p>
        <TeamCodeForm
          action="/teams/join"
          label="Team code"
          code={teamCode}
          error={teamCode ? "No team has this code. The team admin may have made a new one." : undefined}
        />
      </>
    );
  }

  return (
    <JoinTeamPanel team={team} joinAction={joinTeamByCodeAction.bind(null, teamCode)} joinedHref={ROUTES.teams.detail(team.slug)}>
      {team.adminName ? `${team.adminName} runs this team.` : "You have this team's code."}
    </JoinTeamPanel>
  );
}

/** Joining with a team's code, `/teams/join?code=…`. `proxy.ts` remembers it through sign-in and onboarding. */
export default function JoinWithCodePage({ searchParams }: PageProps<"/teams/join">) {
  return (
    <JoinTeamShell>
      <Suspense fallback={<p className="type-body text-on-surface-variant">Finding the team…</p>}>
        <TeamForCode searchParams={searchParams} />
      </Suspense>
    </JoinTeamShell>
  );
}
