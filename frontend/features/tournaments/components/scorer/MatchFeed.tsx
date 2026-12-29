import { TabMessage } from "@/common/components/TabStates";
import { cn } from "@/common/lib/utils";
import type { EventRowType } from "@/features/tournaments/services/footballScoring.service";

const LATEST = 6;

/** The latest events, including when periods start and end. */
export function MatchFeed({ rows }: { rows: EventRowType[] }) {
  if (rows.length === 0) return <TabMessage>Nothing has happened yet.</TabMessage>;

  return (
    <ul className="divide-y divide-outline-variant">
      {rows.slice(0, LATEST).map(({ id, time, period, player, note, team, label, tone, details }) => (
        <li key={id} className="flex items-center justify-between gap-gutter-sm p-gutter-md">
          <div className="min-w-0">
            <p className="type-mono text-primary">{time && time !== "Shootout" ? `${time} · ${period}` : period}</p>
            {player && <p className="type-body wrap-break-word text-on-surface">{player}</p>}
            {team && (
              <p className="text-label-sm wrap-break-word text-on-surface-variant">
                {[team, note ?? details].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <span className={cn("badge shrink-0", tone)}>{time ? label : label.endsWith("ended") ? "Ended" : "Started"}</span>
        </li>
      ))}
    </ul>
  );
}
