import Image from "next/image";
import Link from "next/link";
import { Pencil, SquarePen } from "lucide-react";
import { buttonVariants } from "@/common/components/ui/button";
import { images } from "@/common/constants/images";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import { uploadSrc } from "@/common/services/uploads.service";
import { TournamentPhaseBadge } from "@/features/tournaments/components/TournamentStatusBadge";
import { tournamentDates } from "@/features/tournaments/services/tournaments.service";
import type { PublicTournamentType } from "@/features/tournaments/types/TournamentApiTypes";

type TournamentHubCardProps = {
  tournament: PublicTournamentType;
  /** The visitor helps to run it, so it also links to the organiser's view. */
  canManage: boolean;
};

/** Stitch "Tournaments" card: banner with badges and sport, then name, place, description, dates and actions. */
export function TournamentHubCard({ tournament, canManage }: TournamentHubCardProps) {
  const place = [tournament.venue, tournament.city].filter(Boolean).join(", ");

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
      <div className="relative h-44 bg-primary">
        {/* Uploads come straight from the backend, so they skip the image optimiser. */}
        <Image
          src={uploadSrc(tournament.banner) ?? images.heroScreenImage.src}
          alt=""
          fill
          sizes="(min-width: 768px) 600px, 100vw"
          unoptimized={tournament.banner !== null}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-primary/85 via-primary/20 to-transparent" />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-gutter-sm">
          <TournamentPhaseBadge phase={tournament.phase} />
          {canManage && (
            <span className="badge badge-gold gap-1">
              <SquarePen className="size-3.5" aria-hidden />
              You manage this
            </span>
          )}
        </div>
        <span className="absolute inset-x-gutter-md bottom-3 text-label-sm tracking-wider text-on-primary uppercase">
          {SPORT_LABELS[tournament.sport]}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-lg">
        <h3 className="type-title-lg wrap-break-word text-on-surface">{tournament.name}</h3>
        {place && <p className="type-body wrap-break-word text-on-surface-variant">{place}</p>}
        {tournament.description && (
          <p className="line-clamp-2 type-body wrap-break-word text-on-surface-variant">{tournament.description}</p>
        )}
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md">
        <span className="type-mono text-primary">{tournamentDates(tournament.startDate, tournament.endDate)}</span>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {canManage && (
            <Link
              href={ROUTES.manageTournament(tournament.slug)}
              aria-label={`Manage ${tournament.name}`}
              className={buttonVariants({ variant: "outline" })}
            >
              <Pencil aria-hidden />
              Manage
            </Link>
          )}
          <Link
            href={ROUTES.tournamentDetail(tournament.slug)}
            aria-label={`View ${tournament.name}`}
            className={buttonVariants({ variant: "default" })}
          >
            {tournament.phase === "live" ? "View matches" : "View tournament"}
          </Link>
        </div>
      </footer>
    </article>
  );
}
