import { Suspense } from "react";
import { Trophy } from "lucide-react";
import { getPublicTournaments, getVisitorTournaments } from "@/features/tournaments/data";

type HubStatsProps = Record<"live" | "mine" | "sports", number | undefined>;

function HubStats({ live, mine, sports }: HubStatsProps) {
  return (
    <dl className="flex shrink-0 items-center gap-gutter-md divide-x divide-inverse-primary/25 self-start rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md md:self-auto">
      {[
        { label: "Live now", value: live, tone: "text-secondary-container" },
        { label: "My tournaments", value: mine, tone: "text-on-primary" },
        { label: "Sports active", value: sports, tone: "text-on-primary" },
      ].map(({ label, value, tone }) => (
        <div key={label} className="pr-gutter-md last:pr-0">
          <dt className="text-label-sm text-on-primary/80">{label}</dt>
          <dd className={`type-mono ${tone}`}>{value ?? "–"}</dd>
        </div>
      ))}
    </dl>
  );
}

async function LoadedHubStats() {
  const [tournaments, mine] = await Promise.all([getPublicTournaments(), getVisitorTournaments()]);
  const active = tournaments?.filter(({ phase }) => phase !== "past");
  return (
    <HubStats
      live={active?.filter(({ phase }) => phase === "live").length}
      mine={mine?.length}
      sports={active && new Set(active.map(({ sport }) => sport)).size}
    />
  );
}

/** Stitch "Tournaments": the band above both lists. Only its numbers wait for data. */
export default function TournamentHubLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <section
        aria-labelledby="tournaments-heading"
        className="border-b border-primary-container bg-primary text-on-primary"
      >
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
          <div className="flex flex-col items-start gap-gutter-xs">
            <span className="badge badge-gold gap-1.5 px-3">
              <Trophy className="size-3.5" aria-hidden />
              Tournament hub
            </span>
            <h1 id="tournaments-heading" className="type-headline-lg text-on-primary">
              Tournaments
            </h1>
            <p className="max-w-prose type-body text-on-primary/80">
              Follow the competitions being played now, or switch to the ones you host or help to manage.
            </p>
          </div>
          <Suspense fallback={<HubStats live={undefined} mine={undefined} sports={undefined} />}>
            <LoadedHubStats />
          </Suspense>
        </div>
      </section>
      <div className="flex-1 bg-surface-container-low">{children}</div>
    </>
  );
}
