import { Copy, MessageCircle, MessageSquareText, UserPlus } from "lucide-react";
import { CopyLinkButton } from "@/common/components/CopyLinkButton";
import { SectionCard } from "@/common/components/SectionCard";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { roleLabel } from "@/common/services/text.service";
import type { SelectOption } from "@/common/types/FormTypes";
import { removeInvitedAction, setInvitedRoleAction } from "@/features/teams/actions";
import { PlayerRow } from "@/features/teams/components/squad/PlayerRow";
import { RemovePlayerButton } from "@/features/teams/components/squad/RemovePlayerButton";
import { RoleSelect } from "@/features/teams/components/squad/RoleSelect";
import { smsHref, whatsAppHref } from "@/features/teams/services/inviteLinks.service";
import type { TeamDetailType } from "@/features/teams/types/TeamApiTypes";
import { AddMemberByEmail } from "./AddMemberByEmail";
import { InvitePlayerForm } from "./InvitePlayerForm";

type PlayerInvitesProps = {
  team: TeamDetailType;
  roles: SelectOption[];
  /** The site's address, for the links that are sent. */
  origin: string;
};

/** Players added by name and number who haven't joined with their link yet, and the forms to add more. For the team admin only. */
export function PlayerInvites({ team, roles, origin }: PlayerInvitesProps) {
  const joinBase = origin + ROUTES.teams.join("");

  return (
    <SectionCard
      tinted
      title="Player invites"
      icon={UserPlus}
      description={`Invite players by full name and phone number, ${team.teamCode ? `add them by email, or share the team code ${team.teamCode}` : "or add them by email"}.`}
      badge={<span className="badge badge-gold font-mono tabular-nums">{team.invitedPlayers.length} pending</span>}
      action={
        team.teamCode && (
          <CopyLinkButton link={team.teamCode} copied={`Team code ${team.teamCode} copied.`} variant="outline">
            <Copy aria-hidden />
            Copy team code
          </CopyLinkButton>
        )
      }
    >
      <div className="flex flex-col gap-gutter-md border-b border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md">
        <InvitePlayerForm teamId={team.teamId} teamName={team.teamName} joinBase={joinBase} />
        <AddMemberByEmail teamId={team.teamId} />
      </div>

      {team.invitedPlayers.length > 0 ? (
        <ul className="divide-y divide-outline-variant">
          {team.invitedPlayers.map((player) => {
            const link = player.inviteToken && joinBase + player.inviteToken;
            return (
              <PlayerRow
                key={player.id}
                name={player.name}
                badges={<span className="badge badge-gold">Pending</span>}
                detail={
                  <>
                    {player.phoneNumber && <span className="type-mono">+91 {player.phoneNumber} · </span>}
                    {player.roleName ? roleLabel(player.roleName) : "No role yet"}
                  </>
                }
              >
                {roles.length > 0 && (
                  <RoleSelect
                    playerName={player.name}
                    roles={roles}
                    value={player.roleId}
                    action={setInvitedRoleAction.bind(null, team.teamId, player.id)}
                    className="sm:w-52"
                  />
                )}
                {link && player.phoneNumber && (
                  <>
                    <a
                      href={smsHref(team.teamName, player.name, link, player.phoneNumber)}
                      aria-label={`SMS ${player.name} their invite`}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      <MessageSquareText aria-hidden />
                      SMS
                    </a>
                    <a
                      href={whatsAppHref(team.teamName, link, player.phoneNumber)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`WhatsApp ${player.name} their invite`}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      <MessageCircle aria-hidden />
                      WhatsApp
                    </a>
                    <CopyLinkButton
                      link={link}
                      variant="outline"
                      size="icon"
                      aria-label={`Copy ${player.name}'s link`}
                      title="Copy link"
                    >
                      <Copy aria-hidden />
                    </CopyLinkButton>
                  </>
                )}
                <RemovePlayerButton name={player.name} action={removeInvitedAction.bind(null, team.teamId, player.id)} />
              </PlayerRow>
            );
          })}
        </ul>
      ) : (
        <p className="p-gutter-lg text-center type-body text-on-surface-variant">
          No pending player invites right now.
          Use the form above to invite a player by name and phone number.
        </p>
      )}
    </SectionCard>
  );
}
