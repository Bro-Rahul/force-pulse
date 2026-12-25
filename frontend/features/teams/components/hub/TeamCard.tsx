import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Copy, Share2 } from "lucide-react";
import { CopyLinkButton } from "@/common/components/CopyLinkButton";
import { buttonVariants } from "@/common/components/ui/button";
import { images } from "@/common/constants/images";
import { ROUTES } from "@/common/constants/routes";
import { GAME_BANNERS, SPORT_LABELS } from "@/common/constants/sports";
import { cn } from "@/common/lib/utils";
import { initialsOf, pluralise, shortNameOf } from "@/common/services/text.service";
import { uploadSrc } from "@/common/services/uploads.service";
import { teamCodeMessage } from "@/features/teams/services/inviteLinks.service";
import type { TeamSummaryType } from "@/features/teams/types/TeamApiTypes";

type TeamCardProps = {
  team: TeamSummaryType;
  /** The signed-in user's id, to tell whether they run this team. */
  currentUserId: number;
  /** Null if it couldn't be loaded. */
  playerCount: number | null;
  /** The backend only sends it to the team's admin. */
  teamCode: string | null;
  /** The site's address, for the link that's shared. */
  origin: string;
};

/** Stitch "Teams Management" card: banner, name with access level, bio, and a link to the team's page. */
export function TeamCard({ team, currentUserId, playerCount, teamCode, origin }: TeamCardProps) {
  const isAdmin = team.teamAdminId === currentUserId;
  const upload = uploadSrc(team.banner);
  const place = [team.address, team.sport ? SPORT_LABELS[team.sport] : "Sport not set"].filter(Boolean).join(" · ");

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
      <div className="relative h-28 border-b border-outline-variant bg-primary">
        {/* Uploads come straight from the backend, so they skip the image optimiser. */}
        <Image
          src={upload ?? (team.sport ? GAME_BANNERS[team.sport] : images.heroScreenImage.src)}
          alt=""
          fill
          sizes="(min-width: 768px) 600px, 100vw"
          unoptimized={!!upload}
          className="object-cover"
        />
      </div>
      <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant bg-surface-variant px-gutter-lg py-gutter-md">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <span
            aria-hidden
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl font-display",
              isAdmin ? "bg-primary text-secondary-container" : "bg-surface-container-highest text-primary",
            )}
          >
            {initialsOf(team.name)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate type-title-md text-on-surface">{team.name}</h3>
            <p className="truncate text-label-sm text-on-surface-variant">{place}</p>
          </div>
        </div>
        <span
          className={cn(
            "badge shrink-0",
            isAdmin ? "badge-gold" : "border border-outline-variant bg-surface-container-lowest text-on-surface-variant",
          )}
        >
          {isAdmin ? "Team admin" : "Player"}
        </span>
      </header>
      <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <p className="line-clamp-3 type-body wrap-break-word text-on-surface-variant">
            {team.teamBio || "No team bio yet."}
          </p>
          {teamCode && (
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2">
              <p className="flex items-center gap-gutter-sm text-label-sm text-on-surface-variant">
                Team code: <span className="type-mono tracking-wider text-primary">{teamCode}</span>
              </p>
              <div className="flex items-center gap-1.5">
                <CopyLinkButton
                  link={teamCode}
                  copied={`Team code ${teamCode} copied.`}
                  variant="outline"
                  size="sm"
                  aria-label={`Copy ${team.name}'s team code`}
                >
                  <Copy aria-hidden />
                  Copy
                </CopyLinkButton>
                <CopyLinkButton
                  link={teamCodeMessage(team.name, teamCode, origin + ROUTES.teams.joinWithCode(teamCode))}
                  copied="Invite copied. Paste it to your players."
                  variant="outline"
                  size="sm"
                  aria-label={`Share ${team.name}'s team code`}
                >
                  <Share2 aria-hidden />
                  Share
                </CopyLinkButton>
              </div>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <span className="text-label-sm text-on-surface-variant">
            Admin: {team.teamAdmin ? shortNameOf(team.teamAdmin) : "none"}
            {playerCount !== null && ` · ${pluralise(playerCount, "member")}`}
          </span>
          <Link
            href={ROUTES.teams.detail(team.slug)}
            aria-label={`${isAdmin ? "Manage" : "View"} meta for ${team.name}`}
            className={buttonVariants({ variant: isAdmin ? "default" : "outline" })}
          >
            {isAdmin ? "Manage meta" : "View meta"}
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
