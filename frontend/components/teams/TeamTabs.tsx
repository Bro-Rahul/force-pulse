import { Settings, Trophy, Users } from "lucide-react";
import { PillTabs } from "@/components/common/PillTabs";

const TABS = [
  { id: "squad", label: "Squad", icon: <Users /> },
  { id: "tournaments", label: "Tournaments", icon: <Trophy /> },
  { id: "settings", label: "Settings", icon: <Settings /> },
] as const;

type TabId = (typeof TABS)[number]["id"];

type TeamTabsProps = {
  initialTab: TabId;
  /** A tab without a panel isn't shown. */
  panels: Partial<Record<TabId, React.ReactNode>>;
};

export function TeamTabs({ initialTab, panels }: TeamTabsProps) {
  const tabs = TABS.filter(({ id }) => panels[id]).map((tab) => ({ ...tab, panel: panels[tab.id] }));
  return <PillTabs label="Team sections" tabs={tabs} initialTab={initialTab} />;
}
