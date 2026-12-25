import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Link2, Unlink } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { GAME_BANNERS } from "@/common/constants/sports";
import { uploadSrc } from "@/common/services/uploads.service";
import { TeamCodeBar } from "@/features/teams/components/profile/TeamCodeBar";
import { teamCodeMessage } from "@/features/teams/services/inviteLinks.service";
import { resetEntryCodeAction } from "@/features/tournaments/actions";
import { TournamentPhaseBadge } from "@/features/tournaments/components/TournamentStatusBadge";
import type { getEntryAccess } from "@/features/tournaments/data";
import { sportSummary, todayInIndia, tournamentPhase } from "@/features/tournaments/services/tournaments.service";

type EntryHeaderProps = Awaited<ReturnType<typeof getEntryAccess>> & {
  /** The site's address, for the link that's shared. */
  origin: string;
};

/** Green band of a tournament team's page: image, name, club team, entry code, squad and record. */
export function EntryHeader({ tournament, entry, record, signedIn, entryCode, origin }: EntryHeaderProps) {
  const upload = uploadSrc(entry.teamBanner);
  const linked = entry.teamId !== null;

  return (
    <section aria-labelledby="entry-heading" className="border-b border-primary-container bg-primary text-on-primary">
      <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs text-label-sm">
            <Link
              href={ROUTES.tournamentDetail(tournament.slug, "teams")}
              className="inline-flex items-center gap-1.5 text-secondary-container underline-offset-4 hover:underline"
            >
              <ArrowLeft className="size-4 shrink-0" aria-hidden />
              Back to {tournament.name}
            </Link>
            {signedIn && entry.teamSlug && (
              <Link
                href={ROUTES.teams.detail(entry.teamSlug)}
                className="inline-flex items-center gap-1.5 text-on-primary/80 underline-offset-4 hover:underline"
              >
                <Link2 className="size-4 shrink-0" aria-hidden />
                Open club team
              </Link>
            )}
          </div>
          <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center">
            <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-inverse-primary/25 bg-primary-container sm:w-52">
              {/* Uploads come straight from the backend, so they skip the image optimiser. */}
              <Image
                src={upload ?? GAME_BANNERS[entry.sport]}
                alt=""
                fill
                preload
                sizes="(min-width: 640px) 208px, 100vw"
                unoptimized={!!upload}
                className="object-cover"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="badge badge-gold gap-1.5">
                  {linked ? <Link2 className="size-3.5" aria-hidden /> : <Unlink className="size-3.5" aria-hidden />}
                  {linked ? "Linked club team" : "Tournament only"}
                </span>
                <TournamentPhaseBadge phase={tournamentPhase(tournament, todayInIndia())} />
              </div>
              <h1 id="entry-heading" className="type-headline-lg wrap-break-word text-on-primary">
                {entry.teamName}
              </h1>
              <p className="max-w-prose type-body text-on-primary/80">
                Competing in {tournament.name} · {sportSummary(tournament.sportDetail)}
                {entry.adminName && ` · Team admin: ${entry.adminName}`}
              </p>
              {entryCode && (
                <TeamCodeBar
                  label="Entry code"
                  code={entryCode}
                  message={teamCodeMessage(entry.teamName, entryCode, origin + ROUTES.joinTournamentTeam(entryCode))}
                  resetAction={resetEntryCodeAction.bind(null, entry.id)}
                />
              )}
            </div>
          </div>
        </div>

        <dl className="flex shrink-0 items-center gap-gutter-md self-start rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container lg:self-auto">
          <div>
            <dt className="text-label-sm text-on-primary-container/80">Squad</dt>
            <dd className="type-mono text-secondary-container">{entry.players.length}</dd>
          </div>
          <div className="h-6 w-px bg-inverse-primary/25" aria-hidden />
          <div>
            <dt className="text-label-sm text-on-primary-container/80">Record</dt>
            <dd className="type-mono">{record ? `${record.won}W - ${record.lost}L` : "–"}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
