import type { StandingType } from "@/features/tournaments/services/matches.service";

const CELL = "px-gutter-md py-3 text-right type-mono";

export function PointsTable({ rows }: { rows: StandingType[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-surface-container-low text-label-sm text-on-surface-variant">
          <tr>
            <th scope="col" className="py-3 pr-gutter-md pl-gutter-lg">Pos</th>
            <th scope="col" className="px-gutter-md py-3">Team</th>
            {["Played", "Won", "Drawn", "Lost"].map((label) => (
              <th key={label} scope="col" className="px-gutter-md py-3 text-right">
                <abbr title={label} className="no-underline">{label[0]}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {rows.map((row, index) => (
            <tr key={row.id}>
              <td className="py-3 pr-gutter-md pl-gutter-lg type-mono">{index + 1}</td>
              <th scope="row" className="px-gutter-md py-3 type-title-md text-on-surface">{row.name}</th>
              <td className={CELL}>{row.played}</td>
              <td className={`${CELL} text-primary`}>{row.won}</td>
              <td className={CELL}>{row.drawn}</td>
              <td className={CELL}>{row.lost}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
