import Link from "next/link";
import { ExternalLink, UserPlus, Users } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TabMessage } from "@/common/components/TabStates";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { pluralise, roleLabel } from "@/common/services/text.service";
import type { SelectOption } from "@/common/types/FormTypes";
import { AdminOnlyNotice } from "@/features/teams/components/AdminOnlyNotice";
import { PlayerRow } from "@/features/teams/components/squad/PlayerRow";
import { RemovePlayerButton } from "@/features/teams/components/squad/RemovePlayerButton";
import { RoleSelect } from "@/features/teams/components/squad/RoleSelect";
import { addClubPlayerAction, removeLineUpPlayerAction, setLineUpRoleAction } from "@/features/tournaments/actions";
import type { getEntryAccess } from "@/features/tournaments/data";
import { clubPlayersToAdd } from "@/features/tournaments/services/tournamentTeams.service";
import { AddClubPlayerButton } from "./AddClubPlayerButton";
import { AddPlayerForm } from "./AddPlayerForm";

type EntrySquadProps = Pick<Awaited<ReturnType<typeof getEntryAccess>>, "tournament" | "entry" | "club" | "canManage"> & {
  roles: SelectOption[];
};

const panel = "flex flex-col gap-gutter-sm border-b border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md";

/** The players taking part in this tournament. Those who manage the team add, remove and give them roles. */
export function EntrySquad({ tournament: { slug }, entry, club, canManage, roles }: EntrySquadProps) {
  const toAdd = club ? clubPlayersToAdd(club, entry) : [];

  return (
    <SectionCard
      tinted
      title="Tournament squad"
      icon={Users}
      description={
        entry.teamId === null
          ? "Everyone who plays for this team in the tournament"
          : "Changes here only affect this tournament, not the club team"
      }
      badge={<CountBadge>{pluralise(entry.players.length, "player")}</CountBadge>}
      action={
        canManage &&
        entry.teamSlug && (
          <Link href={ROUTES.teams.detail(entry.teamSlug)} className={buttonVariants({ variant: "outline" })}>
            <ExternalLink aria-hidden />
            View club roster
          </Link>
        )
      }
    >
      {canManage && club && (
        <div className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="flex min-w-0 items-center gap-gutter-sm type-title-md text-on-surface">
              <UserPlus className="size-4.5 shrink-0 text-primary" aria-hidden />
              Add from {club.teamName}
            </h3>
            <p className="text-label-sm text-on-surface-variant">
              {toAdd.length > 0 ? "Choose a club player to add them" : "All of the club's players are in"}
            </p>
          </div>
          {toAdd.length > 0 && (
            <ul className="flex flex-wrap gap-gutter-sm">
              {toAdd.map(({ name, roleName, request }) => (
                <li key={"playerId" in request ? `p${request.playerId}` : `i${request.invitedPlayerId}`}>
                  <AddClubPlayerButton
                    name={name}
                    roleName={roleName && roleLabel(roleName)}
                    action={addClubPlayerAction.bind(null, slug, entry.id, request)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {canManage && (
        <div className={panel}>
          <AddPlayerForm slug={slug} entryId={entry.id} roles={roles} button="Add" success="Player added." />
        </div>
      )}
      {!canManage && !entry.readOnly && entry.adminName && (
        <AdminOnlyNotice>Only the team admin ({entry.adminName}) can add or remove players.</AdminOnlyNotice>
      )}
      {entry.players.length === 0 ? (
        <TabMessage>
          {canManage ? "No players yet. Add them above, or share the entry code so they can join." : "No players yet."}
        </TabMessage>
      ) : (
        <ul className="divide-y divide-outline-variant">
          {entry.players.map((player) => {
            const inClub =
              player.invitedPlayerId !== null || !!club?.teamPlayers.some(({ id }) => id === player.id);
            return (
              <PlayerRow
                key={player.memberId}
                name={player.username}
                avatar={player.avatar}
                badges={
                  <>
                    {player.id !== null && player.id === entry.adminId && (
                      <span className="badge badge-gold">Team admin</span>
                    )}
                    {canManage && club && (
                      <span className={inClub ? "badge badge-sport" : "badge badge-gold"}>
                        {inClub ? "Club player" : "Tournament only"}
                      </span>
                    )}
                    {canManage && player.id === null && <span className="badge badge-sport">No account</span>}
                  </>
                }
                detail={player.roleName ? roleLabel(player.roleName) : "No role yet"}
              >
                {canManage && (
                  <>
                    {roles.length > 0 && (
                      <RoleSelect
                        playerName={player.username}
                        roles={roles}
                        value={player.roleId}
                        action={setLineUpRoleAction.bind(null, slug, entry.id, player.memberId)}
                        className="flex-1 sm:w-52 sm:flex-none"
                      />
                    )}
                    <RemovePlayerButton
                      name={player.username}
                      action={removeLineUpPlayerAction.bind(null, slug, entry.id, player.memberId)}
                    />
                  </>
                )}
              </PlayerRow>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
