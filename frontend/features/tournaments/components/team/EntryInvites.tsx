import { Link2, MessageCircle, UserPlus } from "lucide-react";
import { CopyLinkButton } from "@/common/components/CopyLinkButton";
import { SectionCard } from "@/common/components/SectionCard";
import { TabMessage } from "@/common/components/TabStates";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { PlayerRow } from "@/features/teams/components/squad/PlayerRow";
import { RemovePlayerButton } from "@/features/teams/components/squad/RemovePlayerButton";
import { whatsAppHref } from "@/features/teams/services/inviteLinks.service";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";
import { removeLineUpPlayerAction } from "@/features/tournaments/actions";
import { AddPlayerForm } from "./AddPlayerForm";

type EntryInvitesProps = {
  slug: string;
  entry: TournamentEntryType;
  entryCode: string | null;
  /** The site's address, for the link that's shared. */
  origin: string;
};

/** Bringing players in: by name and number, and with the link they join from. Lists those without an account. */
export function EntryInvites({ slug, entry, entryCode, origin }: EntryInvitesProps) {
  const waiting = entry.players.filter(({ id }) => id === null);
  const link = entryCode && origin + ROUTES.joinTournamentTeam(entryCode);

  return (
    <SectionCard
      tinted
      title="Tournament team invites"
      icon={UserPlus}
      description="Players join this tournament team only, not the club team"
      action={
        link && (
          <div className="flex flex-wrap gap-gutter-sm">
            <CopyLinkButton link={link} copied="Join link copied." variant="outline">
              <Link2 aria-hidden />
              Copy join link
            </CopyLinkButton>
            <a
              href={whatsAppHref(entry.teamName, link)}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <MessageCircle aria-hidden />
              WhatsApp
            </a>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-gutter-sm border-b border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md">
        <AddPlayerForm
          slug={slug}
          entryId={entry.id}
          button="Invite player"
          success="Player added. Now send them the join link."
        />
        <p className="text-label-sm text-on-surface-variant">
          This adds them to the squad straight away. Send them the join link too: if they join with the same phone
          number, their place moves to their account.
        </p>
      </div>
      {waiting.length === 0 ? (
        <TabMessage>Everyone in the squad has an account.</TabMessage>
      ) : (
        <ul className="divide-y divide-outline-variant">
          {waiting.map(({ memberId, username }) => (
            <PlayerRow
              key={memberId}
              name={username}
              badges={<span className="badge badge-gold">Pending</span>}
              detail="In the squad, but hasn't joined with an account yet"
            >
              <RemovePlayerButton
                name={username}
                action={removeLineUpPlayerAction.bind(null, slug, entry.id, memberId)}
              />
            </PlayerRow>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
