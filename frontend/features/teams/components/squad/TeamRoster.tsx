import { roleLabel } from "@/common/services/text.service";
import type { SelectOption } from "@/common/types/FormTypes";
import { removeMemberAction, setMemberRoleAction } from "@/features/teams/actions";
import { AdminOnlyNotice } from "@/features/teams/components/AdminOnlyNotice";
import type { TeamDetailType } from "@/features/teams/types/TeamApiTypes";
import { PlayerRow } from "./PlayerRow";
import { RemovePlayerButton } from "./RemovePlayerButton";
import { RoleSelect } from "./RoleSelect";
import { RosterCard } from "./RosterCard";

type TeamRosterProps = { team: TeamDetailType; currentUserId: number; roles: SelectOption[]; isAdmin: boolean };

/** Everyone with an account, the admin first. The admin sets roles and removes players. */
export function TeamRoster({ team, currentUserId, roles, isAdmin }: TeamRosterProps) {
  const players = [...team.teamPlayers].sort(
    (a, b) => Number(b.id === team.adminId) - Number(a.id === team.adminId) || a.username.localeCompare(b.username),
  );
  const next = isAdmin ? players.find((player) => player.id !== currentUserId) : undefined;

  return (
    <RosterCard
      teamId={team.teamId}
      teamName={team.teamName}
      playerCount={players.length}
      canLeave={players.some((player) => player.id === currentUserId) && (!isAdmin || next !== undefined)}
      nextAdmin={next ? { id: next.id, name: next.username } : null}
    >
      {!isAdmin && (
        <AdminOnlyNotice>
          Removing squad players is restricted to the team admin{team.adminName && ` (${team.adminName})`}.
        </AdminOnlyNotice>
      )}
      <ul className="divide-y divide-outline-variant">
        {players.map((player) => {
          const isTeamAdmin = player.id === team.adminId;
          return (
            <PlayerRow
              key={player.id}
              name={player.username}
              avatar={player.avatar}
              badges={
                <>
                  {isTeamAdmin && <span className="badge badge-gold">Team admin</span>}
                  {player.id === currentUserId && <span className="badge badge-sport">You</span>}
                </>
              }
              detail={player.roleName ? roleLabel(player.roleName) : "No role yet"}
            >
              {isAdmin && roles.length > 0 && (
                <RoleSelect
                  playerName={player.username}
                  roles={roles}
                  value={player.roleId}
                  action={setMemberRoleAction.bind(null, team.teamId, player.id)}
                  className="flex-1 sm:w-52 sm:flex-none"
                />
              )}
              {isTeamAdmin ? (
                <span className="text-label-sm text-on-surface-variant md:w-29.5 md:text-right">Owner</span>
              ) : (
                isAdmin && (
                  <RemovePlayerButton name={player.username} action={removeMemberAction.bind(null, team.teamId, player.id)} />
                )
              )}
            </PlayerRow>
          );
        })}
      </ul>
    </RosterCard>
  );
}
