import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { shortNameOf } from "@/lib/teams";
import type { TeamSummaryType } from "@/types/teams/TeamApiTypes";
import { TeamLogo } from "./TeamVisuals";

type TeamCardProps = {
  team: TeamSummaryType;
  /** The signed-in user's id, to tell whether they run this team. */
  currentUserId: number;
};

/** One team in "My teams": logo, name, access and a link to its page. */
export function TeamCard({ team, currentUserId }: TeamCardProps) {
  const isOwner = team.teamAdminId === currentUserId;

  return (
    <article className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-card">
      <header className="flex items-center gap-gutter-md">
        <TeamLogo name={team.name} logo={team.banner} />
        <div className="min-w-0 flex-1">
          <h4 className="type-title-md wrap-break-word text-on-surface">{team.name}</h4>
          {team.address && <p className="truncate text-label-sm text-on-surface-variant">{team.address}</p>}
        </div>
        <span className={isOwner ? "badge badge-gold shrink-0" : "badge badge-sport shrink-0"}>
          {isOwner ? "Owner" : "Player"}
        </span>
      </header>
      {team.teamBio && <p className="line-clamp-2 type-body text-on-surface-variant">{team.teamBio}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-md">
        <span className="text-label-sm text-on-surface-variant">
          Owner: {isOwner ? "you" : team.teamAdmin ? shortNameOf(team.teamAdmin) : "none"}
        </span>
        <Link
          href={ROUTES.teams.detail(team.slug)}
          aria-label={`${isOwner ? "Manage" : "View"} ${team.name}`}
          className={buttonVariants({ variant: isOwner ? "default" : "outline" })}
        >
          {isOwner ? "Manage team" : "View team"}
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </article>
  );
}
