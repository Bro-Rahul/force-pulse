import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Trophy, User } from "lucide-react";
import { images } from "@/common/constants/images";
import { ROUTES } from "@/common/constants/routes";
import { GAME_BANNERS, SPORT_LABELS } from "@/common/constants/sports";
import { uploadSrc } from "@/common/services/uploads.service";
import { resetTeamCodeAction } from "@/features/teams/actions";
import { teamCodeMessage } from "@/features/teams/services/inviteLinks.service";
import type { TeamDetailType } from "@/features/teams/types/TeamApiTypes";
import { TeamCodeBar } from "./TeamCodeBar";

type TeamHeaderProps = {
  team: TeamDetailType;
  /** The visitor runs the team. */
  isAdmin: boolean;
  /** The site's address, for the link that's shared. */
  origin: string;
};

/** Green band of the team page: banner, name, access level, team code and counts. */
export function TeamHeader({ team, isAdmin, origin }: TeamHeaderProps) {
  const upload = uploadSrc(team.teamBanner);
  const { teamCode } = team;

  return (
    <section aria-labelledby="team-heading" className="border-b border-primary-container bg-primary text-on-primary">
      <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <Link
            href={ROUTES.teams.root}
            className="inline-flex items-center gap-1.5 self-start text-label-sm text-secondary-container underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to My teams
          </Link>
          <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center">
            <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-inverse-primary/25 bg-primary-container sm:w-52">
              {/* Uploads come straight from the backend, so they skip the image optimiser. */}
              <Image
                src={upload ?? (team.sport ? GAME_BANNERS[team.sport] : images.heroScreenImage.src)}
                alt=""
                fill
                preload
                sizes="(min-width: 640px) 208px, 100vw"
                unoptimized={!!upload}
                className="object-cover"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="badge badge-gold gap-1.5">
                  {isAdmin ? <ShieldCheck className="size-3.5" aria-hidden /> : <User className="size-3.5" aria-hidden />}
                  {isAdmin ? "Team admin access" : "Player access (read-only)"}
                </span>
                <span className="badge gap-1 border border-inverse-primary/25 bg-primary-container text-on-primary-container">
                  <Trophy className="size-3.5" aria-hidden />
                  {team.sport ? SPORT_LABELS[team.sport] : "Sport not set"}
                </span>
                <span className="badge bg-success text-on-success">Unlimited roster</span>
              </div>
              <h1 id="team-heading" className="type-headline-lg wrap-break-word text-on-primary">
                {team.teamName}
              </h1>
              <p className="max-w-prose type-body text-on-primary/80">
                Only the team admin can edit the team profile, invite players by name and phone number, or remove
                players from the squad.
              </p>
              {isAdmin && teamCode && (
                <TeamCodeBar
                  label="Team code"
                  code={teamCode}
                  message={teamCodeMessage(team.teamName, teamCode, origin + ROUTES.teams.joinWithCode(teamCode))}
                  resetAction={resetTeamCodeAction.bind(null, team.teamId)}
                />
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container">
          <dl className="flex items-center gap-gutter-md">
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">Players</dt>
              <dd className="type-mono text-secondary-container">{team.teamPlayers.length}</dd>
            </div>
            <div className="h-6 w-px bg-inverse-primary/25" aria-hidden />
            <div className="flex flex-col">
              <dt className="text-label-sm text-on-primary-container/80">Squad cap</dt>
              <dd className="type-mono">None</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
