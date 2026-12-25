import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import { TabMessage } from "@/common/components/TabStates";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import { pluralise } from "@/common/services/text.service";
import { withdrawEntryAction } from "@/features/teams/actions";
import { EntryPlayers } from "@/features/teams/components/EntryPlayers";
import type { getTeamTournaments } from "@/features/teams/data";
import { TournamentPhaseBadge } from "@/features/tournaments/components/TournamentStatusBadge";
import { sportSummary, todayInIndia, tournamentPhase } from "@/features/tournaments/services/tournaments.service";

type TeamEntriesProps = { tournaments: Awaited<ReturnType<typeof getTeamTournaments>>; isAdmin: boolean };

/** Tournaments this team has entered. The admin can withdraw, which asks for a second click. */
export function TeamEntries({ tournaments, isAdmin }: TeamEntriesProps) {
  if (tournaments.length === 0) {
    return (
      <TabMessage>
        This team isn&apos;t in a tournament yet. Give a tournament&apos;s organiser your team code to be added.
      </TabMessage>
    );
  }
  const today = todayInIndia();

  return (
    <ul className="divide-y divide-outline-variant">
      {tournaments.map(({ entry, tournament, record }) => {
        const phase = tournament && tournamentPhase(tournament, today);
        const place = tournament && [tournament.venue, tournament.city].filter(Boolean).join(", ");
        return (
          <li key={entry.id} className="flex flex-col gap-gutter-sm px-gutter-lg py-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h3 className="min-w-0 type-title-md wrap-break-word text-on-surface">{entry.tournamentName}</h3>
                  {phase && <TournamentPhaseBadge phase={phase} />}
                </div>
                <ul className="flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs text-label-sm text-on-surface-variant">
                  <li>
                    {tournament
                      ? `${sportSummary(tournament.sportDetail)} · ${pluralise(tournament.sportDetail.totalTeams, "team")}`
                      : SPORT_LABELS[entry.sport]}
                  </li>
                  {place && <li>{place}</li>}
                  {record && record.played > 0 && (
                    <li className="font-mono tabular-nums text-primary">
                      {record.won}W - {record.lost}L{record.drawn > 0 && ` - ${record.drawn}D`}
                    </li>
                  )}
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {isAdmin && !entry.readOnly && (
                  <ConfirmActionButton
                    label={`Withdraw from ${entry.tournamentName}`}
                    variant="ghost"
                    confirmText="Yes, withdraw"
                    action={withdrawEntryAction.bind(null, entry.id)}
                    success="Team withdrawn."
                  >
                    Withdraw
                  </ConfirmActionButton>
                )}
                {isAdmin && !entry.readOnly && (
                  <Link
                    href={ROUTES.tournamentTeam(entry.tournamentSlug, entry.id)}
                    aria-label={`Manage the line-up for ${entry.tournamentName}`}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Manage line-up
                  </Link>
                )}
                {tournament && (
                  <Link
                    href={ROUTES.tournamentDetail(tournament.slug)}
                    aria-label={`View ${entry.tournamentName}`}
                    className={buttonVariants({ variant: phase === "live" ? "default" : "outline" })}
                  >
                    View tournament
                    <ArrowRight aria-hidden />
                  </Link>
                )}
              </div>
            </div>
            {entry.players.length > 0 && (
              <details>
                <summary className="w-fit cursor-pointer rounded-sm text-label-sm text-primary focus-visible:outline-2 focus-visible:outline-primary">
                  Line-up ({pluralise(entry.players.length, "player")})
                </summary>
                <div className="pt-gutter-sm">
                  <EntryPlayers players={entry.players} />
                </div>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
