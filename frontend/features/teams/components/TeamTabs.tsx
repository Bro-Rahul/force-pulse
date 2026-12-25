import { Settings, Trophy, UserPlus, Users } from "lucide-react";
import { TabLink } from "@/common/components/TabLink";
import { ROUTES } from "@/common/constants/routes";

const ICON = "size-4.5";

type TeamTabsProps = { slug: string; memberCount: number; inviteCount: number; tournamentCount: number; isAdmin: boolean };

/** The strip above a team's sections. Each tab is its own page. Only the team admin may open Invites and Settings. */
export function TeamTabs({ slug, memberCount, inviteCount, tournamentCount, isAdmin }: TeamTabsProps) {
  const tabs = [
    { tab: "members", label: "Members", icon: <Users className={ICON} aria-hidden />, count: memberCount, adminOnly: false },
    { tab: "invites", label: "Invites", icon: <UserPlus className={ICON} aria-hidden />, count: inviteCount, adminOnly: true },
    { tab: "tournaments", label: "Tournaments", icon: <Trophy className={ICON} aria-hidden />, count: tournamentCount, adminOnly: false },
    { tab: "settings", label: "Settings", icon: <Settings className={ICON} aria-hidden />, count: undefined, adminOnly: true },
  ] as const;

  return (
    <nav
      aria-label="Team sections"
      className="flex flex-wrap items-center gap-1.5 rounded-xl border border-outline-variant bg-surface-container-lowest p-1.5"
    >
      {tabs.filter(({ adminOnly }) => isAdmin || !adminOnly).map(({ tab, label, icon, count }) => (
        <TabLink key={tab} tab={tab} href={ROUTES.teams.detail(slug, tab)}>
          {icon}
          {label}
          {count !== undefined && (
            <span className="rounded-full bg-surface-variant px-2 py-0.5 type-mono text-primary group-aria-[current=page]:bg-secondary-container group-aria-[current=page]:text-on-secondary-container">
              {count}
            </span>
          )}
        </TabLink>
      ))}
    </nav>
  );
}
