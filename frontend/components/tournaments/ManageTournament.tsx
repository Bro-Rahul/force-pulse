import Link from "next/link";
import { ArrowLeft, CirclePlus, ListChecks, Pencil, Trash2, Users } from "lucide-react";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { TeamLogo } from "@/components/teams/TeamVisuals";
import { ROUTES } from "@/constants/routes";
import { tournamentDates } from "@/lib/tournaments";
import type { TournamentEntryType } from "@/types/teams/TeamApiTypes";
import type {
  SportType,
  TournamentCategoryType,
  TournamentDetailsType,
  TournamentSummaryType,
} from "@/types/tournaments/TournamentApiTypes";
import { CategoryList } from "./CategoryList";
import { CreateCategoryForm } from "./CreateCategoryForm";
import { DeleteTournament } from "./DeleteTournament";
import { EditTournamentForm } from "./EditTournamentForm";
import { EnteredTeams } from "./EnteredTeams";
import { PublishControl } from "./PublishControl";
import { TournamentStatusBadge } from "./TournamentStatusBadge";

type ManageTournamentProps = {
  tournament: TournamentSummaryType;
  categories: TournamentCategoryType[];
  /** Null when this manager may not edit the details. */
  details: TournamentDetailsType | null;
  /** Null when this manager may not see the teams. */
  entries: TournamentEntryType[] | null;
  /** Already chosen in the "Add a category" form. */
  defaultSport?: SportType;
};

/** One tournament for its organiser: status and publish button, its categories, its details, and delete. */
export function ManageTournament({ tournament, categories, details, entries, defaultSport }: ManageTournamentProps) {
  const place = [tournament.venue, tournament.city].filter(Boolean).join(", ");

  return (
    <>
      <section
        aria-labelledby="manage-heading"
        className="border-b border-primary-container bg-primary text-on-primary"
      >
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
          <div className="flex min-w-0 flex-col gap-gutter-xs">
            <Link
              href={ROUTES.organise}
              className="inline-flex items-center gap-gutter-xs self-start type-label text-on-primary/80 hover:text-on-primary"
            >
              <ArrowLeft className="size-4" aria-hidden />
              My tournaments
            </Link>
            <div className="flex items-center gap-gutter-md">
              {tournament.logo && <TeamLogo name={tournament.name} logo={tournament.logo} />}
              <h1 id="manage-heading" className="min-w-0 type-headline-lg wrap-break-word text-on-primary">
                {tournament.name}
              </h1>
            </div>
            <p className="flex flex-wrap items-center gap-gutter-sm type-body tabular-nums text-on-primary/80">
              <TournamentStatusBadge status={tournament.tournamentStatus} />
              {[tournamentDates(tournament.startDate, tournament.endDate), place].filter(Boolean).join(" · ")}
            </p>
            {details && (
              <a
                href="#edit-details"
                className="inline-flex items-center gap-gutter-xs self-start type-label text-secondary-container underline-offset-4 hover:underline"
              >
                <Pencil className="size-4" aria-hidden />
                Edit details
              </a>
            )}
          </div>
          <PublishControl
            slug={tournament.slug}
            status={tournament.tournamentStatus}
            hasCategories={categories.length > 0}
          />
        </div>
      </section>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <TeamSectionCard
            title="Categories"
            icon={ListChecks}
            description="Each category is one competition that teams can enter, e.g. men's under-19 cricket."
            badge={<CountBadge>{categories.length}</CountBadge>}
          >
            <CategoryList slug={tournament.slug} categories={categories} />
          </TeamSectionCard>

          {entries && (
            <TeamSectionCard title="Teams" icon={Users} badge={<CountBadge>{entries.length}</CountBadge>}>
              <EnteredTeams categories={categories} entries={entries} />
            </TeamSectionCard>
          )}

          <TeamSectionCard title="Add a category" icon={CirclePlus} description="Fields marked * are required.">
            <CreateCategoryForm slug={tournament.slug} defaultSport={defaultSport} />
          </TeamSectionCard>

          {details && (
            <div id="edit-details" className="scroll-mt-24">
              <TeamSectionCard
                title="Edit details"
                icon={Pencil}
                description="Changes to a live tournament show on the home page straight away."
              >
                <EditTournamentForm slug={tournament.slug} details={details} hasLogo={tournament.logo !== null} />
              </TeamSectionCard>
            </div>
          )}

          <TeamSectionCard
            title="Delete tournament"
            icon={Trash2}
            description="Removes it from the home page and from every manager's list."
          >
            <DeleteTournament slug={tournament.slug} name={tournament.name} />
          </TeamSectionCard>
        </div>
      </div>
    </>
  );
}
