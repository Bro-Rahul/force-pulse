import { cn } from "@/common/lib/utils";
import { goalDifference, type StandingType } from "@/features/tournaments/services/matches.service";

type Column = {
  /** Read out, and shown on hover. */
  name: string;
  short: string;
  value: (row: StandingType) => number | string;
  strong?: boolean;
};

const RECORD: Column[] = [
  { name: "Played", short: "P", value: ({ played }) => played },
  { name: "Won", short: "W", value: ({ won }) => won },
  { name: "Drawn", short: "D", value: ({ drawn }) => drawn },
  { name: "Lost", short: "L", value: ({ lost }) => lost },
];

const GOALS_AND_POINTS: Column[] = [
  { name: "Goals for", short: "GF", value: ({ goalsFor }) => goalsFor },
  { name: "Goals against", short: "GA", value: ({ goalsAgainst }) => goalsAgainst },
  {
    name: "Goal difference",
    short: "GD",
    value: (row) => (goalDifference(row) > 0 ? `+${goalDifference(row)}` : goalDifference(row)),
  },
  { name: "Points", short: "Pts", value: ({ points }) => points, strong: true },
];

/** Football also shows goals and points. */
export function PointsTable({ rows, football }: { rows: StandingType[]; football: boolean }) {
  const columns = football ? [...RECORD, ...GOALS_AND_POINTS] : RECORD;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-surface-container-low text-label-sm text-on-surface-variant">
          <tr>
            <th scope="col" className="py-3 pr-gutter-md pl-gutter-lg">Pos</th>
            <th scope="col" className="px-gutter-md py-3">Team</th>
            {columns.map(({ name, short }) => (
              <th key={name} scope="col" className="px-gutter-md py-3 text-right">
                <abbr title={name} className="no-underline">{short}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {rows.map((row, index) => (
            <tr key={row.id}>
              <td className="py-3 pr-gutter-md pl-gutter-lg type-mono">{index + 1}</td>
              <th scope="row" className="px-gutter-md py-3 type-title-md text-on-surface">{row.name}</th>
              {columns.map(({ name, value, strong }) => (
                <td key={name} className={cn("px-gutter-md py-3 text-right type-mono", strong && "text-primary")}>
                  {value(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
