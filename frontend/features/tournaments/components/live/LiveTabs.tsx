import { ChartColumn, ListChecks, Users } from "lucide-react";
import { TabLink } from "@/common/components/TabLink";
import { ROUTES } from "@/common/constants/routes";

const ICON = "size-4.5";
const TABS = [
  { tab: "timeline", label: "Match timeline", icon: <ListChecks className={ICON} aria-hidden /> },
  { tab: "stats", label: "Team stats", icon: <ChartColumn className={ICON} aria-hidden /> },
  { tab: "lineups", label: "Lineups", icon: <Users className={ICON} aria-hidden /> },
] as const;

export function LiveTabs({ slug, matchId }: { slug: string; matchId: number }) {
  return (
    <nav
      aria-label="Match details"
      className="flex max-w-full gap-gutter-xs self-start overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-1.5"
    >
      {TABS.map(({ tab, label, icon }) => (
        <TabLink key={tab} tab={tab} href={ROUTES.watchMatch(slug, matchId, tab)}>
          {icon}
          {label}
        </TabLink>
      ))}
    </nav>
  );
}
