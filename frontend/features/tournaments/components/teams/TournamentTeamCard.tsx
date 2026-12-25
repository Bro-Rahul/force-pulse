import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TeamLogo } from "@/common/components/TeamLogo";
import { pluralise } from "@/common/services/text.service";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";

type TournamentTeamCardProps = {
  entry: TournamentEntryType;
  href: string;
  /** The organiser's remove button. */
  action?: React.ReactNode;
};

/** One team in the tournament, linking to its line-up. */
export function TournamentTeamCard({ entry, href, action }: TournamentTeamCardProps) {
  return (
    <article className="flex min-w-0 items-center justify-between gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md">
      <Link
        href={href}
        className="flex min-w-0 flex-1 items-center gap-gutter-sm rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
      >
        <TeamLogo name={entry.teamName} logo={entry.teamBanner} />
        <span className="min-w-0">
          <span className="block type-title-md wrap-break-word text-on-surface">{entry.teamName}</span>
          <span className="block text-label-sm text-on-surface-variant">
            {[entry.address, pluralise(entry.players.length, "player")].filter(Boolean).join(" · ")}
          </span>
          <span className="inline-flex items-center gap-1 text-label-sm text-primary">
            View players and roles
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </span>
      </Link>
      {action}
    </article>
  );
}
