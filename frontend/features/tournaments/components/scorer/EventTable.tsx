import { cn } from "@/common/lib/utils";
import { TabMessage } from "@/common/components/TabStates";
import type { EventRowType } from "@/features/tournaments/services/footballScoring.service";

const COLUMNS = ["Time", "Player", "Team", "Event", "Details"];

type EventTableProps = {
  rows: EventRowType[];
  /** Buttons at the end of a row, for the scorer. */
  actions?: (row: EventRowType) => React.ReactNode;
};

/** Every goal, card, substitution and shootout kick, latest first. */
export function EventTable({ rows, actions }: EventTableProps) {
  const shown = rows.filter(({ time }) => time !== null);
  if (shown.length === 0) return <TabMessage>Goals, cards and substitutions appear here.</TabMessage>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-140 text-left">
        <thead>
          <tr className="border-b border-outline-variant bg-surface-container-low text-label-sm text-on-surface-variant">
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-gutter-md py-3 first:pl-gutter-lg last:pr-gutter-lg">
                {column}
              </th>
            ))}
            {actions && (
              <th scope="col" className="py-3 pr-gutter-lg pl-gutter-md text-right">
                Change
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {shown.map((row) => {
            const { id, time, player, note, team, label, tone, details } = row;
            return (
              <tr key={id}>
                <td className="py-3 pr-gutter-md pl-gutter-lg type-mono text-primary">{time}</td>
                <td className="px-gutter-md py-3">
                  <span className="type-title-md text-on-surface">{player}</span>
                  {note && <span className="block text-label-sm text-on-surface-variant">{note}</span>}
                </td>
                <td className="px-gutter-md py-3 text-label-sm text-on-surface-variant">{team}</td>
                <td className="px-gutter-md py-3">
                  <span className={cn("badge whitespace-nowrap", tone)}>{label}</span>
                </td>
                <td className="py-3 pr-gutter-lg pl-gutter-md text-label-sm text-on-surface-variant">{details || "–"}</td>
                {actions && <td className="py-3 pr-gutter-lg pl-gutter-md text-right">{actions(row)}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
