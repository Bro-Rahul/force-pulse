import Link from "next/link";
import { ArrowLeft, KeyRound, Mail, MapPin, Pencil, Trash2, Trophy, UserPlus, Users } from "lucide-react";
import type { OpenCategory } from "@/app/(root)/teams/data";
import { CoverCard, CoverStats } from "@/components/common/CoverCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/constants/routes";
import { SPORT_LABELS } from "@/constants/tournaments";
import type { RoleOption } from "@/lib/teams";
import type { TeamDetailType, TournamentEntryType } from "@/types/teams/TeamApiTypes";
import { AddMemberByEmail } from "./AddMemberByEmail";
import { DeleteTeam } from "./DeleteTeam";
import { EditTeamForm } from "./EditTeamForm";
import { EnterTournamentForm } from "./EnterTournamentForm";
import { InvitePlayers } from "./InvitePlayers";
import { TeamEntries } from "./TeamEntries";
import { CountBadge, TeamSectionCard } from "./TeamSectionCard";
import { TeamSquad } from "./TeamSquad";
import { TeamTabs } from "./TeamTabs";
import { TeamLogo } from "./TeamVisuals";
import { TransferTeam } from "./TransferTeam";

type TeamDetailViewProps = {
  team: TeamDetailType;
  currentUserId: number;
  roles: RoleOption[];
  entries: TournamentEntryType[];
  /** Live tournaments this team could enter. */
  openCategories: OpenCategory[];
  /** e.g. "https://…/teams/join/"; an invite token completes it. */
  joinBase: string;
};

const backLink = (
  <Link
    href={ROUTES.teams.root}
    className="inline-flex items-center gap-gutter-xs type-label text-on-primary hover:underline hover:underline-offset-4"
  >
    <ArrowLeft className="size-4" aria-hidden />
    My teams
  </Link>
);

/** Team page: the owner adds players, sets roles, enters tournaments and edits the team; others see the squad. */
export function TeamDetailView({ team, currentUserId, roles, entries, openCategories, joinBase }: TeamDetailViewProps) {
  const isOwner = team.adminId === currentUserId;
  const entered = new Set(entries.map((entry) => entry.categoryId));
  const available = openCategories.filter((category) => !entered.has(category.id));
  const playerCount = team.teamPlayers.length + team.invitedPlayers.length;
  const stats = [
    { label: "Players", value: playerCount },
    { label: "Tournaments", value: entries.length },
  ];

  const squadCard = (
    <TeamSectionCard
      title="Players"
      icon={Users}
      description={isOwner ? "Choose each player's role." : "The team owner chooses each player's role."}
      badge={<CountBadge>{playerCount}</CountBadge>}
    >
      <TeamSquad team={team} currentUserId={currentUserId} roles={roles} joinBase={joinBase} />
    </TeamSectionCard>
  );

  return (
    <>
      <CoverCard coverLink={backLink}>
        <div className="flex min-w-0 flex-col items-center gap-gutter-md text-center sm:flex-row sm:text-left">
          <TeamLogo name={team.teamName} logo={team.teamBanner} large />
          <div className="flex min-w-0 flex-col items-center gap-gutter-xs sm:items-start">
            <h1 className="max-w-full type-headline-lg wrap-break-word text-on-surface">{team.teamName}</h1>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm type-body text-on-surface-variant sm:justify-start">
              {team.sport && <span className="badge badge-gold">{SPORT_LABELS[team.sport]}</span>}
              {team.adminName && <span>Owner: {isOwner ? "you" : team.adminName}</span>}
              {team.address && (
                <span className="flex items-center gap-gutter-xs">
                  <MapPin className="size-4 shrink-0" aria-hidden />
                  {team.address}
                </span>
              )}
            </div>
            {team.teamBio && <p className="max-w-prose type-body text-on-surface-variant">{team.teamBio}</p>}
          </div>
        </div>
        <CoverStats stats={stats} />
      </CoverCard>

      <TeamTabs
        // Without a sport the owner can't set roles or enter tournaments, so that comes first.
        initialTab={isOwner && !team.sport ? "settings" : "squad"}
        panels={{
          squad:
            isOwner && team.inviteToken ? (
              <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
                <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-4">
                  <TeamSectionCard title="Add players" icon={UserPlus} description="They're in the team straight away.">
                    <InvitePlayers
                      teamId={team.teamId}
                      teamName={team.teamName}
                      joinBase={joinBase}
                      inviteToken={team.inviteToken}
                      roles={roles}
                    />
                  </TeamSectionCard>
                  <TeamSectionCard title="Add by email" icon={Mail} description="For players who already have an account.">
                    <AddMemberByEmail teamId={team.teamId} />
                  </TeamSectionCard>
                </div>
                <div className="min-w-0 lg:col-span-8">{squadCard}</div>
              </div>
            ) : (
              squadCard
            ),
          tournaments: (
            <div className="flex flex-col gap-gutter-lg">
              <TeamSectionCard title="Entered" icon={Trophy} badge={<CountBadge>{entries.length}</CountBadge>}>
                <TeamEntries entries={entries} isOwner={isOwner} />
              </TeamSectionCard>
              {isOwner && team.sport && (
                <TeamSectionCard
                  title="Enter a tournament"
                  icon={Trophy}
                  description="Pick a tournament and who's playing."
                >
                  {available.length > 0 ? (
                    <EnterTournamentForm
                      teamId={team.teamId}
                      members={team.teamPlayers}
                      added={team.invitedPlayers}
                      roles={roles}
                      categories={available}
                    />
                  ) : (
                    <p className="p-gutter-xl text-center type-body text-on-surface-variant">
                      There are no {entries.length > 0 && "other "}
                      {SPORT_LABELS[team.sport].toLowerCase()} tournaments to enter right now.
                    </p>
                  )}
                </TeamSectionCard>
              )}
            </div>
          ),
          settings: isOwner && (
            <div className="flex flex-col gap-gutter-lg">
              {!team.sport && (
                <p className="rounded-2xl bg-secondary-container p-gutter-lg type-body text-on-secondary-container">
                  Choose this team&apos;s sport below to give players roles and enter tournaments.
                </p>
              )}
              <TeamSectionCard title="Edit team" icon={Pencil} description="Fields marked * are required.">
                <EditTeamForm team={team} />
              </TeamSectionCard>
              <TeamSectionCard
                title="Change owner"
                icon={KeyRound}
                description="You'll stay in the team, but only the new owner can manage it."
              >
                <TransferTeam
                  teamId={team.teamId}
                  members={team.teamPlayers.filter((player) => player.id !== currentUserId)}
                />
              </TeamSectionCard>
              <TeamSectionCard title="Delete team" icon={Trash2}>
                <DeleteTeam teamId={team.teamId} name={team.teamName} entryCount={entries.length} />
              </TeamSectionCard>
            </div>
          ),
        }}
      />
    </>
  );
}

export function TeamDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading team" className="bg-surface-container-low pb-gutter-xl">
      <CoverCard>
        <div className="flex flex-col items-center gap-gutter-md sm:flex-row">
          <Skeleton className="size-24 shrink-0 rounded-xl motion-reduce:animate-none" />
          <div className="flex flex-col items-center gap-gutter-sm sm:items-start">
            <Skeleton className="h-9 w-56 max-w-[60vw] motion-reduce:animate-none" />
            <Skeleton className="h-5 w-40 motion-reduce:animate-none" />
          </div>
        </div>
        <Skeleton className="h-20 w-full rounded-xl motion-reduce:animate-none md:w-72" />
      </CoverCard>
      <div className="page-container pt-gutter-lg">
        <Skeleton className="h-64 w-full rounded-2xl motion-reduce:animate-none" />
      </div>
    </div>
  );
}
