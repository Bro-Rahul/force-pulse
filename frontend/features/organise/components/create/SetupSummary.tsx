import { CreateTournamentButton } from "./CreateTournamentForm";
import { ChosenFormat, ChosenSport, DetailsProgress, FacilitiesCount, TeamsCount } from "./SetupProgress";

const LINK =
  "flex items-center justify-between gap-gutter-sm rounded-lg bg-surface-container-low px-3 py-2 type-label text-on-surface transition-state hover:bg-surface-variant focus-visible:outline-2 focus-visible:outline-primary";

/** What has been filled in so far, with links to each section and the submit button. */
export function SetupSummary() {
  return (
    <aside
      aria-labelledby="summary-heading"
      className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card lg:sticky lg:top-24 lg:col-span-4"
    >
      <header className="bg-primary px-gutter-lg py-gutter-md text-on-primary">
        <h2 id="summary-heading" className="type-title-lg">
          Setup summary
        </h2>
        <p className="text-label-sm text-on-primary/80">Jump to a section to change it</p>
      </header>
      <div className="flex flex-col gap-gutter-md p-gutter-lg">
        <nav aria-label="Form sections" className="flex flex-col gap-1.5 border-b border-outline-variant pb-gutter-md">
          <a href="#setup-details" className={LINK}>
            01 · Tournament details
            <DetailsProgress />
          </a>
          <a href="#setup-facilities" className={LINK}>
            02 · Facilities requested
            <span className="type-mono text-primary">
              <FacilitiesCount />
            </span>
          </a>
          <a href="#setup-sport" className={LINK}>
            03 · Sport and format
            <span className="type-mono text-primary">
              <TeamsCount />
            </span>
          </a>
        </nav>
        <div className="flex flex-col gap-gutter-sm">
          <span className="type-eyebrow">Selected sport and format</span>
          <div className="flex flex-wrap gap-gutter-sm">
            <span className="badge badge-sport gap-1.5 px-3 py-1">
              <ChosenSport>No sport yet</ChosenSport>
            </span>
            <span className="badge border border-outline-variant bg-surface-container-low px-3 py-1 text-on-surface">
              <ChosenFormat />
            </span>
          </div>
        </div>
        <CreateTournamentButton className="w-full" />
      </div>
    </aside>
  );
}
