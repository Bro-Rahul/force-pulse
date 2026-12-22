import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { shortNameOf } from "@/lib/teams";
import { cn } from "@/lib/utils";
import type { TeamSummaryType } from "@/types/teams/TeamApiTypes";
import { TeamBannerImage, TeamMonogram } from "./TeamVisuals";

type TeamCardProps = {
  team: TeamSummaryType;
  /** The signed-in user's id, to tell whether they run this team. */
  currentUserId: number;
};

/** One team in "My teams" (a `GET /teams` row): banner, name + access badge, bio, home ground and a manage/view link. */
export function TeamCard({ team, currentUserId }: TeamCardProps) {
  const isAdmin = team.teamAdminId === currentUserId;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card">
      <div className="relative h-28 w-full overflow-hidden border-b border-outline-variant bg-primary">
        <TeamBannerImage name={team.name} banner={team.banner} sizes="(min-width: 768px) 600px, 100vw" />
      </div>

      <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant bg-surface-variant px-gutter-lg py-gutter-md">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <TeamMonogram name={team.name} highlight={isAdmin} />
          <div className="min-w-0">
            <h3 className="truncate type-title-md text-on-surface">{team.name}</h3>
            <p className="truncate text-label-sm text-on-surface-variant">{team.address}</p>
          </div>
        </div>
        {isAdmin ? (
          <span className="badge badge-gold shrink-0">Team admin</span>
        ) : (
          <span className="badge shrink-0 border border-outline-variant bg-surface-container-lowest text-on-surface-variant">
            Player
          </span>
        )}
      </header>

      <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
        <p className="type-body text-on-surface-variant">{team.teamBio}</p>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md">
          <span className="text-label-sm text-on-surface-variant">
            Admin: {team.teamAdmin ? shortNameOf(team.teamAdmin) : "Unknown"}
            {isAdmin && " (you)"}
          </span>
          <Link
            href={ROUTES.teams.detail(team.slug)}
            className={cn(
              buttonVariants({ variant: isAdmin ? "default" : "outline", size: "default" }),
              !isAdmin && "text-primary",
            )}
          >
            {isAdmin ? "Manage team" : "View team"}
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
