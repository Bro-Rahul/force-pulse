import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, FileText, ListChecks, MapPin, Phone, User } from "lucide-react";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { buttonVariants } from "@/components/ui/button";
import { images } from "@/constants/images";
import { ROUTES } from "@/constants/routes";
import { categorySummary, tournamentDates, uploadSrc } from "@/lib/tournaments";
import type {
  PublicTournamentDetailsType,
  TournamentCategoryType,
  TournamentPhase,
} from "@/types/tournaments/TournamentApiTypes";
import { TournamentPhaseBadge } from "./TournamentStatusBadge";

type TournamentDetailViewProps = {
  tournament: PublicTournamentDetailsType;
  categories: TournamentCategoryType[];
  phase: TournamentPhase;
  /** Undefined for signed-out visitors, who can't be told. */
  registrationsOpen?: boolean;
  signedIn: boolean;
};

/** A published tournament for visitors: what, when, where, its rules, and registering for each category. */
export function TournamentDetailView({
  tournament,
  categories,
  phase,
  registrationsOpen,
  signedIn,
}: TournamentDetailViewProps) {
  const place = [tournament.venue, tournament.city].filter(Boolean).join(", ");
  const canRegister = phase !== "past" && (!signedIn || registrationsOpen);
  const texts = [
    { title: "Game rules", text: tournament.gameRules },
    { title: "Terms and conditions", text: tournament.termsAndConditions },
  ].filter((item) => item.text);

  return (
    <>
      <div className="relative h-48 overflow-hidden bg-primary sm:h-64">
        {/* Uploads come straight from the backend, so they skip the image optimiser. */}
        <Image
          src={uploadSrc(tournament.banner) ?? images.heroScreenImage.src}
          alt=""
          fill
          priority
          sizes="100vw"
          unoptimized={tournament.banner !== null}
          className="object-cover"
        />
      </div>
      <div className="flex-1 bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <section aria-labelledby="tournament-heading" className="flex flex-col gap-gutter-md">
            <Link
              href={ROUTES.tournaments}
              className="inline-flex items-center gap-gutter-xs self-start type-label text-primary underline-offset-4 hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden />
              All tournaments
            </Link>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 id="tournament-heading" className="min-w-0 type-headline-lg wrap-break-word text-on-surface">
                {tournament.name}
              </h1>
              <TournamentPhaseBadge phase={phase} />
            </div>
            <ul className="flex flex-wrap gap-x-gutter-lg gap-y-gutter-xs type-body text-on-surface-variant">
              <li className="flex items-center gap-gutter-xs tabular-nums">
                <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden />
                {tournamentDates(tournament.startDate, tournament.endDate)}
              </li>
              {place && (
                <li className="flex items-center gap-gutter-xs">
                  <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                  {place}
                </li>
              )}
              {tournament.organiserName && (
                <li className="flex items-center gap-gutter-xs">
                  <User className="size-4 shrink-0 text-primary" aria-hidden />
                  Organiser: {tournament.organiserName}
                </li>
              )}
              {tournament.organiserPhone && (
                <li className="flex items-center gap-gutter-xs tabular-nums">
                  <Phone className="size-4 shrink-0 text-primary" aria-hidden />
                  <a href={`tel:+91${tournament.organiserPhone}`} className="text-primary underline underline-offset-4">
                    +91 {tournament.organiserPhone}
                  </a>
                </li>
              )}
            </ul>
            {tournament.description && (
              <p className="max-w-prose type-body whitespace-pre-line text-on-surface">{tournament.description}</p>
            )}
          </section>

          <TeamSectionCard
            title="Categories"
            icon={ListChecks}
            description={
              phase === "past"
                ? "This tournament has finished."
                : canRegister
                  ? "Pick one to register your team."
                  : "This tournament isn't taking registrations right now."
            }
            badge={<CountBadge>{categories.length}</CountBadge>}
          >
            <ul className="divide-y divide-outline-variant">
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex flex-col justify-between gap-gutter-md p-gutter-lg sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="type-title-md wrap-break-word text-on-surface">{categorySummary(category)}</h3>
                    <p className="text-label-sm tabular-nums text-on-surface-variant">
                      Up to {category.totalTeams} teams · {category.playersPerTeam} players each ·{" "}
                      {category.substitutesAllow} substitutes
                    </p>
                  </div>
                  {canRegister && (
                    <Link
                      href={ROUTES.tournamentRegister(tournament.slug, category.slug)}
                      aria-label={`Register a team for ${categorySummary(category)}`}
                      className={buttonVariants({ variant: "secondary" })}
                    >
                      Register a team
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </TeamSectionCard>

          {texts.map(({ title, text }) => (
            <TeamSectionCard key={title} title={title} icon={FileText}>
              <p className="max-w-prose p-gutter-lg type-body whitespace-pre-line text-on-surface">{text}</p>
            </TeamSectionCard>
          ))}
        </div>
      </div>
    </>
  );
}
