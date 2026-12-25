import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { TeamLogo } from "@/common/components/TeamLogo";
import { buttonVariants } from "@/common/components/ui/button";
import { images } from "@/common/constants/images";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import { tournamentDates } from "@/features/tournaments/services/tournaments.service";
import { uploadSrc } from "@/common/services/uploads.service";
import type { TournamentPhase, TournamentSummaryType } from "@/features/tournaments/types/TournamentApiTypes";
import { TournamentPhaseBadge } from "./TournamentStatusBadge";

type TournamentCardProps = {
  tournament: TournamentSummaryType;
  phase: TournamentPhase;
};

/** One tournament: banner, logo, name + status, description, dates and place. */
export function TournamentCard({ tournament, phase }: TournamentCardProps) {
  const place = [tournament.venue, tournament.city].filter(Boolean).join(", ");

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card">
      <div className="relative h-36 w-full overflow-hidden border-b border-outline-variant bg-primary">
        {/* Uploads come straight from the backend, so they skip the image optimiser. */}
        <Image
          src={uploadSrc(tournament.banner) ?? images.heroScreenImage.src}
          alt=""
          fill
          sizes="(min-width: 768px) 600px, 100vw"
          unoptimized={tournament.banner !== null}
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-gutter-md p-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="flex min-w-0 items-center gap-gutter-sm">
            {tournament.logo && <TeamLogo name={tournament.name} logo={tournament.logo} />}
            <h3 className="min-w-0 type-title-lg wrap-break-word text-on-surface">{tournament.name}</h3>
          </div>
          <TournamentPhaseBadge phase={phase} />
        </div>
        <span className="badge badge-sport self-start">{SPORT_LABELS[tournament.sport]}</span>
        {tournament.description && (
          <p className="line-clamp-3 type-body text-on-surface-variant">{tournament.description}</p>
        )}
        <ul className="mt-auto flex flex-col gap-gutter-xs border-t border-outline-variant pt-gutter-md text-label-sm text-on-surface-variant">
          <li className="flex items-center gap-gutter-sm tabular-nums">
            <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden />
            {tournamentDates(tournament.startDate, tournament.endDate)}
          </li>
          {place && (
            <li className="flex items-center gap-gutter-sm">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
              {place}
            </li>
          )}
        </ul>
        <Link
          href={ROUTES.tournamentDetail(tournament.slug)}
          aria-label={`View ${tournament.name}`}
          className={buttonVariants({ variant: "outline" })}
        >
          View tournament
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </article>
  );
}
