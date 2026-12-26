import Link from "next/link";
import { TeamLogo } from "@/common/components/TeamLogo";
import { ROUTES } from "@/common/constants/routes";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";

/** One team in a generated fixture. Its page opens in a new tab, because leaving this one loses the draw. */
export function FixtureTeam({ entry }: { entry: TournamentEntryType }) {
  return (
    <Link
      href={ROUTES.tournamentTeam(entry.tournamentSlug, entry.id)}
      target="_blank"
      title={entry.teamName}
      className="flex min-w-0 flex-1 items-center gap-gutter-sm rounded-lg text-on-surface transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
    >
      <TeamLogo name={entry.teamName} logo={entry.teamBanner} size="sm" />
      <span className="truncate type-title-md">{entry.teamName}</span>
      <span className="sr-only">(opens in a new tab)</span>
    </Link>
  );
}
