import Link from "next/link";
import { ArrowRight, CircleAlert, IdCard, Medal, Shield, Trophy } from "lucide-react";
import { DetailItem, ProfileSectionCard } from "@/features/profile/components/ProfileSectionCard";
import { TeamLogo } from "@/common/components/TeamLogo";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { SPORT_LABELS } from "@/common/constants/sports";
import { placeOf } from "@/features/profile/services/profile.service";
import { sportIcon } from "@/common/lib/sportIcon";
import { roleLabel } from "@/common/services/text.service";
import { pickedRoleLabels } from "@/common/services/sportsRoles.service";
import type { UserProfileType } from "@/features/profile/types/UserProfileType";
import type { PickedSport, SportsRoleNode } from "@/common/types/SportsRolesTypes";
import type { TeamSummaryType, TournamentEntryType } from "@/features/teams/types/TeamApiTypes";

type ProfileOverviewProps = {
  userId: number;
  profile: UserProfileType;
  sports: SportsRoleNode[];
  picked: PickedSport[];
  teams: TeamSummaryType[];
  tournaments: TournamentEntryType[];
};

function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-1 rounded-sm type-label text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
      {children}
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

function Empty({ children, href, action }: { children: React.ReactNode; href: string; action: string }) {
  return (
    <div className="flex flex-col items-start gap-gutter-md">
      <p className="type-body text-on-surface-variant">{children}</p>
      <Link href={href} className={buttonVariants({ variant: "outline" })}>
        {action}
      </Link>
    </div>
  );
}

/** The profile's home: sports, teams and tournaments, with contact details beside them. */
export function ProfileOverview({ userId, profile, sports, picked, teams, tournaments }: ProfileOverviewProps) {
  const account = profile.accountDetails;
  const location = profile.locationDetail;
  const missing = [
    !account?.phoneNumber && { label: "Add your phone number", href: ROUTES.profile.personalDetail },
    !location?.city && { label: "Add your location", href: ROUTES.profile.personalDetail },
    picked.length === 0 && { label: "Choose your sports and roles", href: ROUTES.profile.sportsRoles },
  ].filter((item) => item !== false);

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-2">
        <ProfileSectionCard
          title="My sports"
          icon={Medal}
          action={picked.length > 0 && <CardLink href={ROUTES.profile.sportsRoles}>Edit</CardLink>}
        >
          {picked.length > 0 ? (
            <ul className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              {picked.map(({ sportId, roles }) => {
                const sport = sports.find((item) => item.id === sportId);
                if (!sport) return null;
                const Icon = sportIcon(sport.name);
                return (
                  <li key={sportId} className="flex flex-col gap-gutter-sm rounded-xl bg-surface-container-low p-gutter-md">
                    <span className="flex items-center gap-gutter-sm type-title-md capitalize text-on-surface">
                      <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                      {sport.name}
                    </span>
                    <ul className="flex flex-wrap gap-gutter-xs" aria-label={`${sport.name} roles`}>
                      {pickedRoleLabels(sport, roles).map((label) => (
                        <li key={label} className="badge badge-sport">
                          {roleLabel(label)}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty href={ROUTES.profile.sportsRoles} action="Choose sports">
              You haven&apos;t chosen any sports yet.
            </Empty>
          )}
        </ProfileSectionCard>

        <ProfileSectionCard
          title="My teams"
          icon={Shield}
          action={teams.length > 0 && <CardLink href={ROUTES.teams.root}>All teams</CardLink>}
        >
          {teams.length > 0 ? (
            <ul className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              {teams.slice(0, 4).map((team) => (
                <li key={team.id}>
                  <Link
                    href={ROUTES.teams.detail(team.slug)}
                    className="flex h-full items-center gap-gutter-md rounded-xl border border-outline-variant p-gutter-md transition-state hover:border-primary hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <TeamLogo name={team.name} logo={team.banner} />
                    <span className="flex min-w-0 flex-col">
                      <span className="type-title-md wrap-break-word text-on-surface">{team.name}</span>
                      <span className="text-label-sm text-on-surface-variant">
                        {[team.sport && SPORT_LABELS[team.sport], team.teamAdminId === userId ? "Owner" : "Player"]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty href={ROUTES.teams.root} action="Create a team">
              You aren&apos;t in a team yet. Create one, or ask a team owner for an invite link.
            </Empty>
          )}
        </ProfileSectionCard>

        <ProfileSectionCard title="My tournaments" icon={Trophy}>
          {tournaments.length > 0 ? (
            <ul className="divide-y divide-outline-variant">
              {tournaments.map((entry) => {
                const role = entry.players.find((player) => player.id === userId)?.roleName;
                return (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-gutter-sm py-gutter-md first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="type-title-md wrap-break-word text-on-surface">{entry.tournamentName}</p>
                      <p className="text-label-sm text-on-surface-variant">
                        {SPORT_LABELS[entry.sport]} · with {entry.teamName}
                      </p>
                    </div>
                    {role && <span className="badge badge-gold">{roleLabel(role)}</span>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="type-body text-on-surface-variant">
              Tournaments you play in will show here once your team enters one.
            </p>
          )}
        </ProfileSectionCard>
      </div>

      <div className="flex min-w-0 flex-col gap-gutter-lg">
        {missing.length > 0 && (
          <ProfileSectionCard title="Finish your profile" icon={CircleAlert}>
            <ul className="flex flex-col gap-gutter-sm">
              {missing.map(({ label, href }) => (
                <li key={label}>
                  <CardLink href={href}>{label}</CardLink>
                </li>
              ))}
            </ul>
          </ProfileSectionCard>
        )}
        <ProfileSectionCard
          title="Contact"
          icon={IdCard}
          description="Only you can see this page."
          action={<CardLink href={ROUTES.profile.personalDetail}>Edit</CardLink>}
        >
          <dl className="flex flex-col gap-gutter-md">
            <DetailItem label="Email" value={account?.email} />
            <DetailItem label="Phone" value={account?.phoneNumber} mono />
            <DetailItem
              label="Location"
              value={[placeOf(profile), location?.pinCode].filter(Boolean).join(", ")}
            />
          </dl>
        </ProfileSectionCard>
      </div>
    </div>
  );
}
