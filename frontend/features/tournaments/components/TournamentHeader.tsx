import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { images } from "@/common/constants/images";
import { ROUTES } from "@/common/constants/routes";
import { uploadSrc } from "@/common/services/uploads.service";
import { sportSummary, tournamentDates } from "@/features/tournaments/services/tournaments.service";
import type { PublicTournamentDetailsType, TournamentPhase } from "@/features/tournaments/types/TournamentApiTypes";
import { TournamentPhaseBadge } from "./TournamentStatusBadge";

type TournamentHeaderProps = {
  tournament: PublicTournamentDetailsType;
  phase: TournamentPhase;
  /** Null when the matches couldn't be loaded. */
  matchCount: number | null;
  /** Buttons for the tournament's admins. */
  adminActions?: React.ReactNode;
};

/** Green band of the Stitch "Tournament Detail" screen, above every tab. */
export function TournamentHeader({ tournament, phase, matchCount, adminActions }: TournamentHeaderProps) {
  const { sportDetail } = tournament;
  const place = [tournament.venue, tournament.city].filter(Boolean).join(", ");

  return (
    <section
      aria-labelledby="tournament-heading"
      className="border-b border-primary-container bg-primary text-on-primary"
    >
      <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <Link
            href={ROUTES.tournaments}
            className="inline-flex items-center gap-1.5 self-start text-label-sm text-secondary-container underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to tournaments
          </Link>
          <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center">
            <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-inverse-primary/25 bg-primary-container sm:w-52">
              {/* Uploads come straight from the backend, so they skip the image optimiser. */}
              <Image
                src={uploadSrc(tournament.banner) ?? images.heroScreenImage.src}
                alt=""
                fill
                priority
                sizes="(min-width: 640px) 208px, 100vw"
                unoptimized={tournament.banner !== null}
                className="object-cover"
              />
            </div>
            <div className="flex min-w-0 flex-col items-start gap-gutter-xs">
              <TournamentPhaseBadge phase={phase} />
              <h1 id="tournament-heading" className="max-w-full type-headline-lg wrap-break-word text-on-primary">
                {tournament.name}
              </h1>
              <p className="max-w-prose type-body tabular-nums text-on-primary/80">
                {[sportSummary(sportDetail), place, tournamentDates(tournament.startDate, tournament.endDate)]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-gutter-md">
          <div className="rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md">
            <dl className="flex items-center gap-gutter-md divide-x divide-inverse-primary/25">
              <div className="pr-gutter-md">
                <dt className="text-label-sm text-on-primary/80">Matches</dt>
                <dd className="type-mono text-secondary-container">{matchCount ?? "–"}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-primary/80">Teams</dt>
                <dd className="type-mono text-on-primary">
                  {tournament.registeredTeams} of {sportDetail.totalTeams}
                </dd>
              </div>
            </dl>
          </div>
          {adminActions}
        </div>
      </div>
    </section>
  );
}
