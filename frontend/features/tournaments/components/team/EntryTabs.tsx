import { CalendarDays, Settings, UserPlus, Users } from "lucide-react";
import { TabLink } from "@/common/components/TabLink";
import { ROUTES } from "@/common/constants/routes";

const ICON = "size-4.5";

type EntryTabsProps = {
  slug: string;
  entryId: number;
  squadCount: number;
  inviteCount: number;
  matchCount: number | undefined;
  /** Only those who manage the team may open Invites and Settings. */
  canManage: boolean;
};

/** The strip above a tournament team's sections. Each tab is its own page. */
export function EntryTabs({ slug, entryId, squadCount, inviteCount, matchCount, canManage }: EntryTabsProps) {
  const tabs = [
    { tab: "squad", label: "Squad", icon: <Users className={ICON} aria-hidden />, count: squadCount, manage: false },
    { tab: "invites", label: "Invites", icon: <UserPlus className={ICON} aria-hidden />, count: inviteCount, manage: true },
    { tab: "fixtures", label: "Fixtures", icon: <CalendarDays className={ICON} aria-hidden />, count: matchCount, manage: false },
    { tab: "settings", label: "Link & settings", icon: <Settings className={ICON} aria-hidden />, count: undefined, manage: true },
  ] as const;

  return (
    <nav
      aria-label="Tournament team sections"
      className="flex flex-wrap items-center gap-1.5 rounded-xl border border-outline-variant bg-surface-container-lowest p-1.5"
    >
      {tabs
        .filter(({ manage }) => canManage || !manage)
        .map(({ tab, label, icon, count }) => (
          <TabLink key={tab} tab={tab} href={ROUTES.tournamentTeam(slug, entryId, tab)}>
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
