import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { GAME_BANNERS, SPORT_LABELS } from "@/common/constants/sports";
import { cn } from "@/common/lib/utils";
import { initialsOf, pluralise, roleLabel } from "@/common/services/text.service";
import { uploadSrc } from "@/common/services/uploads.service";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";
import { TournamentPhaseBadge } from "@/features/tournaments/components/TournamentStatusBadge";
import { todayInIndia, tournamentDates, tournamentPhase } from "@/features/tournaments/services/tournaments.service";
import type { PublicTournamentDetailsType } from "@/features/tournaments/types/TournamentApiTypes";

type MyTournamentTeamCardProps = {
  entry: TournamentEntryType;
  /** Null if it couldn't be loaded. */
  tournament: PublicTournamentDetailsType | null;
  currentUserId: number;
};

/** One of the user's tournament teams: its tournament, their part in it, and a link to its page. */
export function MyTournamentTeamCard({ entry, tournament, currentUserId }: MyTournamentTeamCardProps) {
  const isAdmin = entry.adminId === currentUserId;
  const role = entry.players.find(({ id }) => id === currentUserId)?.roleName;
  const upload = uploadSrc(entry.teamBanner);

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
      <div className="relative h-28 border-b border-outline-variant bg-primary">
        {/* Uploads come straight from the backend, so they skip the image optimiser. */}
        <Image
          src={upload ?? GAME_BANNERS[entry.sport]}
          alt=""
          fill
          sizes="(min-width: 768px) 600px, 100vw"
          unoptimized={!!upload}
          className="object-cover"
        />
      </div>
      <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant bg-surface-variant px-gutter-lg py-gutter-md">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-secondary-container"
          >
            {initialsOf(entry.teamName)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate type-title-md text-on-surface">{entry.teamName}</h3>
            <p className="truncate text-label-sm text-on-surface-variant">{entry.tournamentName}</p>
          </div>
        </div>
        <span
          className={cn(
            "badge shrink-0",
            isAdmin ? "badge-gold" : "border border-outline-variant bg-surface-container-lowest text-on-surface-variant",
          )}
        >
          {isAdmin ? "Team admin" : "Player"}
        </span>
      </header>
      <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {tournament && <TournamentPhaseBadge phase={tournamentPhase(tournament, todayInIndia())} />}
          <span className="badge badge-sport">{SPORT_LABELS[entry.sport]}</span>
          {role && <span className="badge badge-sport">You: {roleLabel(role)}</span>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <span className="text-label-sm tabular-nums text-on-surface-variant">
            {[pluralise(entry.players.length, "player"), tournament && tournamentDates(tournament.startDate, tournament.endDate)]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <Link
            href={ROUTES.tournamentTeam(entry.tournamentSlug, entry.id)}
            aria-label={`${isAdmin ? "Manage" : "View"} ${entry.teamName} in ${entry.tournamentName}`}
            className={buttonVariants({ variant: isAdmin ? "default" : "outline" })}
          >
            {isAdmin ? "Manage team" : "View team"}
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
