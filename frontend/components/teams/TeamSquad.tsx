"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, LogOut, MessageCircle, MessageSquareText, UserMinus } from "lucide-react";
import {
  leaveTeamAction,
  removeInvitedAction,
  removeMemberAction,
  setInvitedRoleAction,
  setMemberRoleAction,
} from "@/app/(root)/teams/actions";
import { UserAvatar } from "@/components/common/UserAvatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import { roleLabel, type RoleOption } from "@/lib/teams";
import { cn } from "@/lib/utils";
import type { TeamDetailType } from "@/types/teams/TeamApiTypes";
import { copyLink, smsHref, whatsAppHref } from "./InvitePlayers";
import { RoleSelect } from "./RoleSelect";

type TeamSquadProps = {
  team: TeamDetailType;
  currentUserId: number;
  roles: RoleOption[];
  /** e.g. "https://…/teams/join/"; an added player's token completes it. */
  joinBase: string;
};

const gridClass = "grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-2";
const cardClass = "flex min-w-0 flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-md";

/** Everyone in the team, with or without an account. The owner sets roles, sends links and removes players. */
export function TeamSquad({ team, currentUserId, roles, joinBase }: TeamSquadProps) {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  const [confirming, setConfirming] = useState<string | null>(null);

  const isOwner = team.adminId === currentUserId;
  const players = [...team.teamPlayers].sort(
    (a, b) => Number(b.id === team.adminId) - Number(a.id === team.adminId) || a.username.localeCompare(b.username),
  );
  const isMember = players.some((player) => player.id === currentUserId);
  const nextOwner = isOwner ? players.find((player) => player.id !== currentUserId) : undefined;
  // An owner on their own has nobody to hand the team to.
  const canLeave = isMember && (!isOwner || nextOwner !== undefined);

  const removeButton = (key: string, name: string) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Remove ${name}`}
      title="Remove"
      disabled={pending}
      onClick={() => setConfirming(key)}
      className="ml-auto shrink-0 text-on-surface-variant"
    >
      <UserMinus aria-hidden />
    </Button>
  );

  const confirmButtons = (action: string, onConfirm: () => void) => (
    <div className="flex flex-wrap gap-gutter-sm">
      <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(null)}>
        Cancel
      </Button>
      <Button type="button" variant="destructive" disabled={pending} onClick={onConfirm}>
        Yes, {action}
      </Button>
    </div>
  );

  return (
    <>
      <ul className={gridClass}>
        {players.map((player) => {
          const key = `member-${player.id}`;
          const isMe = player.id === currentUserId;
          return (
            <li key={player.id} className={cardClass}>
              <div className="flex items-center gap-gutter-sm">
                <UserAvatar name={player.username} src={player.avatar} className="size-11" />
                <div className="flex min-w-0 flex-col items-start gap-gutter-xs">
                  <p className="max-w-full type-title-md wrap-break-word text-on-surface">{player.username}</p>
                  {(player.id === team.adminId || isMe) && (
                    <div className="flex gap-gutter-xs">
                      {player.id === team.adminId && <span className="badge badge-gold">Owner</span>}
                      {isMe && <span className="badge badge-sport">You</span>}
                    </div>
                  )}
                </div>
                {isOwner && !isMe && confirming !== key && removeButton(key, player.username)}
              </div>
              {confirming === key ? (
                confirmButtons("remove", () =>
                  run(() => removeMemberAction(team.teamId, player.id), {
                    success: `${player.username} removed.`,
                    onSuccess: () => setConfirming(null),
                  }),
                )
              ) : isOwner && roles.length > 0 ? (
                <RoleSelect
                  playerName={player.username}
                  roles={roles}
                  value={player.roleId}
                  disabled={pending}
                  onChange={(roleId) =>
                    run(() => setMemberRoleAction(team.teamId, player.id, roleId), { success: "Role saved." })
                  }
                  className="mt-auto sm:w-full"
                />
              ) : (
                <p className="mt-auto type-body text-on-surface-variant">
                  {player.roleName ? roleLabel(player.roleName) : "No role yet"}
                </p>
              )}
            </li>
          );
        })}
        {team.invitedPlayers.map((player) => {
          const link = player.inviteToken && joinBase + player.inviteToken;
          const key = `invited-${player.id}`;
          return (
            <li key={player.id} className={cardClass}>
              <div className="flex items-center gap-gutter-sm">
                <UserAvatar name={player.name} className="size-11" />
                <div className="min-w-0">
                  <p className="type-title-md wrap-break-word text-on-surface">{player.name}</p>
                  {player.phoneNumber && (
                    <p className="type-mono text-on-surface-variant">+91 {player.phoneNumber}</p>
                  )}
                </div>
                {isOwner && confirming !== key && removeButton(key, player.name)}
              </div>
              {confirming === key ? (
                confirmButtons("remove", () =>
                  run(() => removeInvitedAction(team.teamId, player.id), {
                    success: `${player.name} removed.`,
                    onSuccess: () => setConfirming(null),
                  }),
                )
              ) : !isOwner ? (
                <p className="mt-auto type-body text-on-surface-variant">
                  {player.roleName ? roleLabel(player.roleName) : "No role yet"}
                </p>
              ) : (
                <>
                  <RoleSelect
                    playerName={player.name}
                    roles={roles}
                    value={player.roleId}
                    disabled={pending || roles.length === 0}
                    onChange={(roleId) =>
                      run(() => setInvitedRoleAction(team.teamId, player.id, roleId), { success: "Role saved." })
                    }
                    className="sm:w-full"
                  />
                  {link && player.phoneNumber && (
                    <div className="flex flex-wrap gap-gutter-sm">
                      <a
                        href={smsHref(team.teamName, player.name, link, player.phoneNumber)}
                        aria-label={`SMS ${player.name} their invite`}
                        className={cn(buttonVariants({ variant: "default" }), "flex-1")}
                      >
                        <MessageSquareText aria-hidden />
                        SMS
                      </a>
                      <a
                        href={whatsAppHref(team.teamName, link, player.phoneNumber)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`WhatsApp ${player.name} their invite`}
                        className={cn(buttonVariants({ variant: "outline" }), "flex-1")}
                      >
                        <MessageCircle aria-hidden />
                        WhatsApp
                      </a>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Copy ${player.name}'s link`}
                        title="Copy link"
                        onClick={() => copyLink(link)}
                      >
                        <Copy aria-hidden />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>

      {canLeave && (
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant px-gutter-lg py-gutter-md">
          <p className="text-label-sm text-on-surface-variant">
            {nextOwner ? `If you leave, ${nextOwner.username} becomes the owner.` : "You can leave this team at any time."}
          </p>
          {confirming === "leave" ? (
            confirmButtons("leave", () =>
              run(() => leaveTeamAction(team.teamId, nextOwner?.id ?? null), {
                success: `You've left ${team.teamName}.`,
                onSuccess: () => router.replace(ROUTES.teams.root),
              }),
            )
          ) : (
            <Button type="button" variant="ghost" disabled={pending} onClick={() => setConfirming("leave")}>
              <LogOut aria-hidden />
              Leave team
            </Button>
          )}
        </div>
      )}
    </>
  );
}
