import { CirclePlus, Trophy } from "lucide-react";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { pluralise } from "@/lib/teams";
import type { TournamentSummaryType } from "@/types/tournaments/TournamentApiTypes";
import { CreateTournamentForm } from "./CreateTournamentForm";
import { TournamentCard } from "./TournamentCard";
import type { OrganiserContact } from "./TournamentFields";

type OrganiseHubProps = {
  /** `GET /organize/tournaments/managed-tournament` for the signed-in user. */
  tournaments: TournamentSummaryType[];
  /** Earliest start date allowed, "yyyy-mm-dd". */
  today: string;
  /** Fills in the contact fields. */
  organiser: OrganiserContact;
};

/** Organiser hub, laid out like the teams hub: title band, create form and the user's tournaments. */
export function OrganiseHub({ tournaments, today, organiser }: OrganiseHubProps) {
  return (
    <>
      <section
        aria-labelledby="organise-heading"
        className="border-b border-primary-container bg-primary text-on-primary"
      >
        <div className="page-container flex flex-col gap-gutter-xs py-gutter-xl">
          <span className="badge badge-gold gap-1.5 self-start">
            <Trophy className="size-3.5" aria-hidden />
            Organiser hub
          </span>
          <h1 id="organise-heading" className="type-headline-lg text-on-primary">
            Organise a tournament
          </h1>
          <p className="max-w-prose type-body text-on-primary/80">
            Create it as a draft, add the categories teams can enter, then publish it when you&apos;re ready.
          </p>
        </div>
      </section>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container flex flex-col gap-gutter-xl">
          <TeamSectionCard
            title="Create a new tournament"
            icon={CirclePlus}
            description="Fields marked * are required."
          >
            <CreateTournamentForm today={today} organiser={organiser} />
          </TeamSectionCard>

          <TeamSectionCard
            title="My tournaments"
            icon={Trophy}
            description="Tournaments you created or help to manage."
            badge={<CountBadge>{pluralise(tournaments.length, "tournament")}</CountBadge>}
          >
            {tournaments.length > 0 ? (
              <div className="grid grid-cols-1 gap-gutter-lg p-gutter-lg md:grid-cols-2">
                {tournaments.map((tournament) => (
                  <TournamentCard key={tournament.id} tournament={tournament} manage />
                ))}
              </div>
            ) : (
              <p className="p-gutter-xl text-center type-body text-on-surface-variant">
                You don&apos;t manage any tournaments yet. Create one above to get started.
              </p>
            )}
          </TeamSectionCard>
        </div>
      </div>
    </>
  );
}
