import { EntryPlayers } from "@/components/teams/EntryPlayers";
import { TeamLogo } from "@/components/teams/TeamVisuals";
import { pluralise } from "@/lib/teams";
import { categorySummary } from "@/lib/tournaments";
import type { TournamentEntryType } from "@/types/teams/TeamApiTypes";
import type { TournamentCategoryType } from "@/types/tournaments/TournamentApiTypes";
import { RemoveEntry } from "./RemoveEntry";

type EnteredTeamsProps = { categories: TournamentCategoryType[]; entries: TournamentEntryType[] };

/** Teams that have entered, separated by category (and so by sport), with their line-ups. */
export function EnteredTeams({ categories, entries }: EnteredTeamsProps) {
  if (entries.length === 0) {
    return (
      <p className="p-gutter-xl text-center type-body text-on-surface-variant">
        No teams yet. Team owners can enter from their team page once the tournament is live.
      </p>
    );
  }

  return categories.map((category) => {
    const teams = entries.filter((entry) => entry.categoryId === category.id);
    return (
      <section key={category.id} className="border-b border-outline-variant last:border-b-0">
        <h3 className="flex flex-wrap justify-between gap-gutter-sm bg-surface-container-low px-gutter-lg py-gutter-sm type-label text-on-surface">
          {categorySummary(category)}
          <span className="tabular-nums text-on-surface-variant">
            {teams.length} of {pluralise(category.totalTeams, "team")}
          </span>
        </h3>
        {teams.length > 0 && (
          <ul className="divide-y divide-outline-variant">
            {teams.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-gutter-sm p-gutter-lg">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <TeamLogo name={entry.teamName} logo={entry.teamBanner} />
                  <h4 className="min-w-0 type-title-md wrap-break-word text-on-surface">{entry.teamName}</h4>
                  <div className="ml-auto">
                    <RemoveEntry entryId={entry.id} teamName={entry.teamName} />
                  </div>
                </div>
                <EntryPlayers players={entry.players} showUnchecked />
                {entry.players.some((player) => player.id === null) && (
                  <p className="text-label-sm text-on-surface-variant">
                    We couldn&apos;t check the age or gender of players without an account. Please check them yourself.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  });
}
