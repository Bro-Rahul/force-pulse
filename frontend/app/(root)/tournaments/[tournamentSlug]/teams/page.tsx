import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserMinus, UserPlus, Users } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { pluralise } from "@/common/services/text.service";
import { withdrawEntryAction } from "@/features/teams/actions";
import { TabMessage, TabSkeleton } from "@/common/components/TabStates";
import { TournamentTeamCard } from "@/features/tournaments/components/teams/TournamentTeamCard";
import { AddTeamPanel } from "@/features/organise/components/teams/AddTeamPanel";
import { getTournament, getTournamentAccess, getTournamentTeams } from "@/features/tournaments/data";
import { isTournamentFinished } from "@/features/tournaments/services/tournaments.service";
import { addTeamUrl, readAddTeam } from "@/features/tournaments/services/tournamentUrls.service";

export const metadata: Metadata = { title: "Teams" };

type Props = PageProps<"/tournaments/[tournamentSlug]/teams">;

async function Teams({ params, searchParams }: Props) {
  const [{ tournamentSlug: slug }, query] = await Promise.all([params, searchParams]);
  const [teams, access, tournament] = await Promise.all([
    getTournamentTeams(slug),
    getTournamentAccess(slug),
    getTournament(slug),
  ]);
  const full = tournament.registeredTeams >= tournament.sportDetail.totalTeams;
  const mayAdd = access.canEdit && !isTournamentFinished(tournament);
  const adding = mayAdd && !full ? readAddTeam(query) : undefined;

  return (
    <SectionCard
      title="Participating teams"
      icon={Users}
      description="Every team in the tournament and its players"
      badge={teams && <CountBadge>{pluralise(teams.length, "team")}</CountBadge>}
      action={
        mayAdd &&
        (full ? (
          <span className="badge badge-gold">All places taken</span>
        ) : (
          !adding && (
            <Link href={addTeamUrl(slug, "code")} replace scroll={false} className={buttonVariants()}>
              <UserPlus aria-hidden />
              Add team
            </Link>
          )
        ))
      }
    >
      {adding && <AddTeamPanel slug={slug} method={adding} />}
      {!teams ? (
        <TabMessage alert>We can&apos;t load the teams right now. Please try again shortly.</TabMessage>
      ) : teams.length === 0 ? (
        <TabMessage>No teams yet.</TabMessage>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-lg p-gutter-lg md:grid-cols-2">
          {teams.map((entry) => (
            <li key={entry.id} className="grid min-w-0">
              <TournamentTeamCard
                entry={entry}
                href={ROUTES.tournamentTeam(slug, entry.id)}
                action={
                  access.canEdit &&
                  !entry.readOnly && (
                    <ConfirmActionButton
                      label={`Remove ${entry.teamName}`}
                      size="icon"
                      variant="ghost"
                      confirmText="Yes, remove"
                      action={withdrawEntryAction.bind(null, entry.id)}
                      success={`${entry.teamName} removed.`}
                    >
                      <UserMinus aria-hidden />
                    </ConfirmActionButton>
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export default function TeamsPage(props: Props) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <Teams {...props} />
    </Suspense>
  );
}
