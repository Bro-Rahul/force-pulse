import type { Metadata } from "next";
import { Suspense } from "react";
import { KeyRound } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { nullIfNotFound } from "@/common/repository/apiErrors";
import { JoinTeamPanel, JoinTeamShell } from "@/features/teams/components/join/JoinTeamPanel";
import { TeamCodeForm } from "@/features/teams/components/join/TeamCodeForm";
import { joinTournamentTeamAction } from "@/features/tournaments/actions";
import { getTournamentTeamByCode } from "@/features/tournaments/repository/matches.repo";

export const metadata: Metadata = {
  title: "Join a tournament team · Force Pulse",
  robots: { index: false },
};

type Props = PageProps<"/tournaments/join">;

async function TeamForCode({ searchParams }: Pick<Props, "searchParams">) {
  const { code } = await searchParams;
  const entryCode = typeof code === "string" ? code.trim() : "";
  const entry = entryCode ? await getTournamentTeamByCode(entryCode).catch(nullIfNotFound) : null;

  if (!entry || entry.readOnly) {
    return (
      <>
        <span className="flex size-14 items-center justify-center rounded-xl bg-primary text-secondary-container">
          <KeyRound className="size-6" aria-hidden />
        </span>
        <h1 className="type-headline-md text-on-surface">
          {entry ? "This tournament has finished" : "Join a tournament team"}
        </h1>
        <p className="type-body text-on-surface-variant">
          {entry
            ? `${entry.teamName} can't take new players any more. Have another code?`
            : "Enter the entry code your team admin shared with you."}
        </p>
        <TeamCodeForm
          action="/tournaments/join"
          label="Entry code"
          code={entry ? undefined : entryCode}
          error={!entry && entryCode ? "No tournament team has this code. Your team admin may have made a new one." : undefined}
        />
      </>
    );
  }

  return (
    <JoinTeamPanel
      team={entry}
      joinAction={joinTournamentTeamAction.bind(null, entryCode)}
      joinedHref={ROUTES.tournamentTeam(entry.tournamentSlug, entry.id)}
    >
      You&apos;ll play for this team in {entry.tournamentName}. You need a phone number on your profile to join.
    </JoinTeamPanel>
  );
}

/** Joining a team for one tournament, `/tournaments/join?code=…`. `proxy.ts` remembers it through sign-in. */
export default function JoinTournamentTeamPage({ searchParams }: Props) {
  return (
    <JoinTeamShell>
      <Suspense fallback={<p className="type-body text-on-surface-variant">Finding the team…</p>}>
        <TeamForCode searchParams={searchParams} />
      </Suspense>
    </JoinTeamShell>
  );
}
