import { Award, ChartColumn, Info, Medal, ShieldCheck, Swords, Users } from "lucide-react";
import { TabLink } from "@/common/components/TabLink";
import { ROUTES } from "@/common/constants/routes";

const ICON = "size-4.5";
const TABS = [
  { tab: "matches", label: "Matches", icon: <Swords className={ICON} aria-hidden /> },
  { tab: "teams", label: "Teams", icon: <Users className={ICON} aria-hidden /> },
  { tab: "points", label: "Points table", icon: <ChartColumn className={ICON} aria-hidden /> },
  { tab: "leaderboard", label: "Leaderboard", icon: <Medal className={ICON} aria-hidden /> },
  { tab: "sponsors", label: "Sponsors", icon: <Award className={ICON} aria-hidden /> },
  { tab: "details", label: "Details", icon: <Info className={ICON} aria-hidden /> },
] as const;

/** The strip under the header. Each tab is its own page. Only admins may open Permissions. */
export function TournamentTabs({ slug, isAdmin }: { slug: string; isAdmin: boolean }) {
  return (
    <nav
      aria-label="Tournament sections"
      className="sticky top-16 z-20 sm:top-20 border-b border-outline-variant bg-surface-container-lowest"
    >
      <div className="page-container flex gap-gutter-xs overflow-x-auto py-gutter-sm">
        {TABS.map(({ tab, label, icon }) => (
          <TabLink key={tab} tab={tab} href={ROUTES.tournamentDetail(slug, tab)}>
            {icon}
            {label}
          </TabLink>
        ))}
        {isAdmin && (
          <TabLink tab="permissions" href={ROUTES.tournamentDetail(slug, "permissions")}>
            <ShieldCheck className={ICON} aria-hidden />
            Permissions
          </TabLink>
        )}
      </div>
    </nav>
  );
}
