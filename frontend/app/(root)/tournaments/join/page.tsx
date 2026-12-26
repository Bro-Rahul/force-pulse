import type { Metadata } from "next";
import { Suspense } from "react";
import { KeyRound } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabSkeleton } from "@/common/components/TabStates";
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
      <SectionCard
        tinted
        title={entry ? "This tournament has finished" : "Enter your entry code"}
        icon={KeyRound}
        description={
          entry
            ? `${entry.teamName} can't take new players any more. You can try another code`
            : "Use the entry code your team admin shared with you"
        }
      >
        <div className="p-gutter-lg">
          <TeamCodeForm
            action="/tournaments/join"
            label="Entry code"
            code={entry ? undefined : entryCode}
            error={!entry && entryCode ? "No tournament team has this code. Your team admin may have made a new one." : undefined}
          />
        </div>
      </SectionCard>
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
    <JoinTeamShell
      title="Join a tournament team"
      description="Find the team with its entry code, check it, then join its squad for the tournament."
    >
      <Suspense fallback={<TabSkeleton />}>
        <TeamForCode searchParams={searchParams} />
      </Suspense>
    </JoinTeamShell>
  );
}
