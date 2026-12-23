import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Phone, User } from "lucide-react";
import { TeamLogo } from "@/components/teams/TeamVisuals";
import { buttonVariants } from "@/components/ui/button";
import { images } from "@/constants/images";
import { ROUTES } from "@/constants/routes";
import { SPORT_LABELS } from "@/constants/tournaments";
import { tournamentDates, uploadSrc } from "@/lib/tournaments";
import type { SportType, TournamentPhase, TournamentSummaryType } from "@/types/tournaments/TournamentApiTypes";
import { TournamentPhaseBadge, TournamentStatusBadge } from "./TournamentStatusBadge";

type TournamentCardProps = {
  tournament: TournamentSummaryType;
  /** Sport badges (public list). */
  sports?: SportType[];
  /** Shown to visitors in place of the organiser's status. */
  phase?: TournamentPhase;
  /** Adds the link to the organiser's page. */
  manage?: boolean;
};

/** One tournament: banner, logo, name + status, description, dates, place and contact. */
export function TournamentCard({ tournament, sports = [], phase, manage }: TournamentCardProps) {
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
          {phase ? <TournamentPhaseBadge phase={phase} /> : <TournamentStatusBadge status={tournament.tournamentStatus} />}
        </div>
        {sports.length > 0 && (
          <div className="flex flex-wrap gap-gutter-xs">
            {sports.map((sport) => (
              <span key={sport} className="badge badge-sport">
                {SPORT_LABELS[sport]}
              </span>
            ))}
          </div>
        )}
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
          {tournament.organiserName && (
            <li className="flex items-center gap-gutter-sm">
              <User className="size-4 shrink-0 text-primary" aria-hidden />
              Organiser: {tournament.organiserName}
            </li>
          )}
          {tournament.organiserPhone && (
            <li className="flex items-center gap-gutter-sm tabular-nums">
              <Phone className="size-4 shrink-0 text-primary" aria-hidden />
              <a
                href={`tel:+91${tournament.organiserPhone}`}
                aria-label={`Call the organiser of ${tournament.name}`}
                className="text-primary underline underline-offset-4"
              >
                +91 {tournament.organiserPhone}
              </a>
            </li>
          )}
        </ul>
        {!manage && (
          <Link
            href={ROUTES.tournamentDetail(tournament.slug)}
            aria-label={`${phase === "past" ? "View" : "View and register for"} ${tournament.name}`}
            className={buttonVariants({ variant: "outline" })}
          >
            {phase === "past" ? "View tournament" : "View & register"}
            <ArrowRight aria-hidden />
          </Link>
        )}
        {manage && (
          <Link
            href={ROUTES.organiseDetail(tournament.id)}
            aria-label={`Manage ${tournament.name}`}
            className={buttonVariants({ variant: "default" })}
          >
            Manage tournament
            <ArrowRight aria-hidden />
          </Link>
        )}
      </div>
    </article>
  );
}
