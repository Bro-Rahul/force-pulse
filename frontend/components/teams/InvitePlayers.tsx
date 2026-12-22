"use client";

import { useRef, useState } from "react";
import { Copy, MessageCircle, RefreshCw, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import { invitePlayerAction, resetInviteLinkAction } from "@/app/(root)/teams/actions";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { Button, buttonVariants } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";
import type { RoleOption } from "@/lib/teams";

export async function copyLink(link: string) {
  try {
    await navigator.clipboard.writeText(link);
    toast.success("Link copied.");
  } catch {
    // Browsers only allow this on https and localhost.
    toast.error("Couldn't copy it. Select the link and copy it by hand.");
  }
}

export const whatsAppHref = (teamName: string, link: string, phone = "") =>
  `https://wa.me/${phone && `91${phone}`}?text=${encodeURIComponent(`Join ${teamName} on Force Pulse: ${link}`)}`;

/** Opens the sender's own messages app with the invite written. "?&" is the form both Android and iPhone accept. */
export const smsHref = (teamName: string, playerName: string, link: string, phone: string) =>
  `sms:+91${phone}?&body=${encodeURIComponent(`Hi ${playerName}, join ${teamName} on Force Pulse: ${link}`)}`;

function openOnPhone(href: string) {
  // Computers often have no messages app, so there the owner uses the buttons in the list instead.
  if (!window.matchMedia("(pointer: coarse)").matches) return;
  const link = document.createElement("a");
  link.href = href;
  document.body.append(link);
  link.click();
  link.remove();
}

type InvitePlayersProps = {
  teamId: number;
  teamName: string;
  /** e.g. "https://…/teams/join/"; an invite token completes it. */
  joinBase: string;
  inviteToken: string;
  roles: RoleOption[];
};

/** Owner only: add a player by name and number, or share the team's link. */
export function InvitePlayers({ teamId, teamName, joinBase, inviteToken, roles }: InvitePlayersProps) {
  const inviteLink = joinBase + inviteToken;
  const formRef = useRef<HTMLFormElement>(null);
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => invitePlayerAction(teamId, data), {
      success: "Player added to the team.",
      onSuccess: (player) => {
        setErrors({});
        formRef.current?.reset();
        openOnPhone(smsHref(teamName, player.name, joinBase + player.inviteToken, player.phone));
      },
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <div className="flex flex-col divide-y divide-outline-variant">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        aria-busy={pending}
        className="grid grid-cols-1 items-start gap-gutter-md p-gutter-lg md:grid-cols-3 lg:grid-cols-1"
      >
        <TextField
          label="Player name"
          name="name"
          required
          maxLength={100}
          autoComplete="off"
          error={errors.name}
        />
        <TextField
          label="Mobile number"
          name="phoneNumber"
          type="tel"
          mono
          required
          autoComplete="off"
          placeholder="98765 43210"
          error={errors.phoneNumber}
        />
        <SelectField
          label="Role"
          name="roleId"
          placeholder={roles.length > 0 ? "Choose later" : "Set the team's sport first"}
          options={roles}
          disabled={roles.length === 0}
          error={errors.roleId}
        />
        <Button type="submit" disabled={pending} className="h-11 w-full md:col-span-3 lg:col-span-1">
          <UserPlus aria-hidden />
          Add player
        </Button>
        <p className="text-label-sm text-on-surface-variant md:col-span-3 lg:col-span-1">
          On your phone, your messages app then opens with their link. Sending it is optional: it lets them see the team on their own account.
        </p>
      </form>

      <div className="flex flex-col gap-gutter-sm bg-surface-container-low p-gutter-lg">
        <label htmlFor="team-invite-link" className="type-label text-on-surface">
          Or share the team link
        </label>
        <div className="flex flex-col gap-gutter-sm">
          <input
            id="team-invite-link"
            readOnly
            value={inviteLink}
            onFocus={(event) => event.currentTarget.select()}
            className="h-10 w-full min-w-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 font-mono text-mono-md text-on-surface"
          />
          <div className="flex flex-wrap gap-gutter-sm">
            <Button type="button" onClick={() => copyLink(inviteLink)}>
              <Copy aria-hidden />
              Copy link
            </Button>
            <a
              href={whatsAppHref(teamName, inviteLink)}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <MessageCircle aria-hidden />
              WhatsApp
            </a>
            <Button
              type="button"
              variant="ghost"
              disabled={pending}
              onClick={() => run(() => resetInviteLinkAction(teamId), { success: "New link made. The old one has stopped working." })}
            >
              <RefreshCw aria-hidden />
              New link
            </Button>
          </div>
        </div>
        <p className="text-label-sm text-on-surface-variant">
          Anyone with this link can join. Make a new link if it reaches the wrong people.
        </p>
      </div>
    </div>
  );
}
