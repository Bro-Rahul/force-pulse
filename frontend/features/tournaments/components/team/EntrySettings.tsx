import Link from "next/link";
import { ExternalLink, Link2, SquarePen, Trash2 } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import { SectionCard } from "@/common/components/SectionCard";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { removeTournamentTeamAction } from "@/features/tournaments/actions";
import type { getEntryAccess } from "@/features/tournaments/data";
import { tournamentTeamFormValues } from "@/features/tournaments/services/tournamentTeams.service";
import { EntrySettingsForm } from "./EntrySettingsForm";

type EntrySettingsProps = Pick<Awaited<ReturnType<typeof getEntryAccess>>, "tournament" | "entry" | "club">;

/** Which club team it comes from, its details in this tournament, and taking it out. */
export function EntrySettings({ tournament, entry, club }: EntrySettingsProps) {
  const linked = entry.teamId !== null;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <SectionCard
        tinted
        title="Club team link"
        icon={Link2}
        description="The permanent team this one was made from"
        badge={<span className="badge badge-gold">{linked ? "Linked" : "Tournament only"}</span>}
        action={
          entry.teamSlug && (
            <Link href={ROUTES.teams.detail(entry.teamSlug)} className={buttonVariants({ variant: "outline" })}>
              <ExternalLink aria-hidden />
              Open club team
            </Link>
          )
        }
      >
        <p className="max-w-prose p-gutter-lg type-body text-on-surface-variant">
          {linked
            ? `Linked to ${club?.teamName ?? "a club team"}. ${entry.adminName ? `${entry.adminName}, its team admin,` : "Its team admin"} manages this team. The club's own name, players and roles don't change when you edit this one.`
            : "This team exists only in this tournament, so it has no team admin. The tournament's organisers and editors manage it."}
        </p>
      </SectionCard>

      <SectionCard
        tinted
        title="Tournament team settings"
        icon={SquarePen}
        description="Name, location, bio and image for this tournament only"
      >
        <EntrySettingsForm entryId={entry.id} values={tournamentTeamFormValues(entry)} />
      </SectionCard>

      <SectionCard
        tinted
        title="Remove from tournament"
        icon={Trash2}
        description="Frees the team's place. A team with matches can't be removed until they're deleted"
      >
        <div className="p-gutter-lg">
          <ConfirmActionButton
            label={`Remove ${entry.teamName} from the tournament`}
            variant="destructive"
            confirmText="Yes, remove team"
            action={removeTournamentTeamAction.bind(null, entry.id)}
            success={`${entry.teamName} removed.`}
            redirectTo={ROUTES.tournamentDetail(tournament.slug, "teams")}
          >
            <Trash2 aria-hidden />
            Remove team
          </ConfirmActionButton>
        </div>
      </SectionCard>
    </div>
  );
}
