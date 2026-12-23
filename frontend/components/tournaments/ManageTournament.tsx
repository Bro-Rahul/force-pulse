import Link from "next/link";
import { ArrowLeft, CirclePlus, ListChecks, Pencil, ShieldCheck, Trash2, Users } from "lucide-react";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { TeamLogo } from "@/components/teams/TeamVisuals";
import { ROUTES } from "@/constants/routes";
import { tournamentDates } from "@/lib/tournaments";
import type { TournamentEntryType } from "@/types/teams/TeamApiTypes";
import type {
  SportType,
  TournamentCategoryType,
  TournamentDetailsType,
  TournamentManagerType,
  TournamentSummaryType,
} from "@/types/tournaments/TournamentApiTypes";
import { CategoryList } from "./CategoryList";
import { CategoryForm } from "./CategoryForm";
import { DeleteTournament } from "./DeleteTournament";
import { EditTournamentForm } from "./EditTournamentForm";
import { EnteredTeams } from "./EnteredTeams";
import { ManageAccess } from "./ManageAccess";
import { PublishControl } from "./PublishControl";
import { RegistrationControl } from "./RegistrationControl";
import { TournamentStatusBadge } from "./TournamentStatusBadge";

type ManageTournamentProps = {
  tournament: TournamentSummaryType;
  categories: TournamentCategoryType[];
  /** Null when this manager may not edit the details. */
  details: TournamentDetailsType | null;
  /** Null when this manager may not see the teams. */
  entries: TournamentEntryType[] | null;
  /** Null when this manager isn't an admin. */
  managers: TournamentManagerType[] | null;
  currentUserId: number;
  acceptsRegistrations: boolean;
  /** Already chosen in the "Add a category" form. */
  defaultSport?: SportType;
};

/** One tournament for its managers: its categories, teams and details. Admins also publish, manage access and delete. */
export function ManageTournament({
  tournament,
  categories,
  details,
  entries,
  managers,
  currentUserId,
  acceptsRegistrations,
  defaultSport,
}: ManageTournamentProps) {
  // Only admins get the managers list, and only they may publish or delete.
  const isAdmin = managers !== null;
  const canEdit = details !== null;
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
          {isAdmin && (
            <div className="flex shrink-0 flex-col gap-gutter-sm md:items-end">
              <PublishControl
                slug={tournament.slug}
                status={tournament.tournamentStatus}
                hasCategories={categories.length > 0}
              />
              {tournament.tournamentStatus === "LIVE" && (
                <RegistrationControl slug={tournament.slug} open={acceptsRegistrations} />
              )}
            </div>
          )}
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
            <CategoryList slug={tournament.slug} categories={categories} canEdit={canEdit} />
          </TeamSectionCard>

          {entries && (
            <TeamSectionCard title="Teams" icon={Users} badge={<CountBadge>{entries.length}</CountBadge>}>
              <EnteredTeams categories={categories} entries={entries} />
            </TeamSectionCard>
          )}

          {canEdit && (
            <TeamSectionCard title="Add a category" icon={CirclePlus} description="Fields marked * are required.">
              <CategoryForm slug={tournament.slug} defaultSport={defaultSport} />
            </TeamSectionCard>
          )}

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

          {managers && (
            <TeamSectionCard
              title="Manage access"
              icon={ShieldCheck}
              description="Choose who can help run this tournament, and what they can do."
              badge={<CountBadge>{managers.length}</CountBadge>}
            >
              <ManageAccess slug={tournament.slug} managers={managers} currentUserId={currentUserId} />
            </TeamSectionCard>
          )}

          {isAdmin && (
            <TeamSectionCard
              title="Delete tournament"
              icon={Trash2}
              description="Removes it from the home page and from every manager's list."
            >
              <DeleteTournament slug={tournament.slug} name={tournament.name} />
            </TeamSectionCard>
          )}
        </div>
      </div>
    </>
  );
}
