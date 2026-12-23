import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, UserPlus } from "lucide-react";
import { TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { RegisterTeamForm } from "@/components/tournaments/RegisterTeamForm";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { categorySummary, todayInIndia, tournamentPhase } from "@/lib/tournaments";
import { getRegistrationsOpen, getTournament, getTournamentCategory, getVisitor } from "../../data";

export const metadata: Metadata = { title: "Register a team · Force Pulse" };

/** Per-request page with dynamic slugs, so it opts out of instant-navigation validation like the team page. */
export const instant = false;

type Props = PageProps<"/tournaments/[tournamentSlug]/[categorySlug]">;

async function Register({ params }: Props) {
  const { tournamentSlug, categorySlug } = await params;
  const [tournament, category, registrationsOpen, visitor] = await Promise.all([
    getTournament(tournamentSlug),
    getTournamentCategory(tournamentSlug, categorySlug),
    getRegistrationsOpen(tournamentSlug),
    getVisitor(),
  ]);
  const finished = tournamentPhase(tournament, todayInIndia()) === "past";

  return (
    <div className="flex-1 bg-surface-container-low py-gutter-xl">
      <div className="page-container flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <Link
            href={ROUTES.tournamentDetail(tournament.slug)}
            className="inline-flex items-center gap-gutter-xs self-start type-label text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {tournament.name}
          </Link>
          <h1 className="type-headline-lg text-on-surface">Register a team</h1>
          <p className="type-body text-on-surface-variant">{categorySummary(category)}</p>
        </div>

        {!visitor ? (
          <div className="flex flex-col items-start gap-gutter-md rounded-2xl border border-outline-variant bg-surface-container-lowest p-gutter-lg">
            <p className="type-body text-on-surface-variant">Sign in first. You&apos;ll be the team&apos;s owner.</p>
            <Link href={ROUTES.login} className={buttonVariants({ variant: "default" })}>
              Sign in
            </Link>
          </div>
        ) : finished || !registrationsOpen ? (
          <p className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-gutter-lg type-body text-on-surface-variant">
            {finished ? "This tournament has finished." : "This tournament isn't taking registrations right now."}
          </p>
        ) : (
          <>
            <p className="type-body text-on-surface-variant">
              Already have a team?{" "}
              <Link href={ROUTES.teams.root} className="text-primary underline underline-offset-4">
                Enter it from its team page
              </Link>
              .
            </p>
            <TeamSectionCard title="New team" icon={UserPlus} description="Fields marked * are required.">
              <RegisterTeamForm
                tournamentSlug={tournament.slug}
                tournamentName={tournament.name}
                category={category}
                me={{ name: visitor.username, email: visitor.email }}
              />
            </TeamSectionCard>
          </>
        )}
      </div>
    </div>
  );
}

export default function RegisterTeamPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading…</p>
        </div>
      }
    >
      <Register {...props} />
    </Suspense>
  );
}
