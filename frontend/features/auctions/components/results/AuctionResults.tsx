import { CircleSlash, Download, Medal, Shield } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { TeamLogo } from "@/common/components/TeamLogo";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { rupees } from "@/common/services/money.service";
import { pluralise } from "@/common/services/text.service";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { ReturnPlayersButton } from "./ReturnPlayersButton";

/** Highest bids, each team's players and the unsold list; the Excel file has the same and more. */
export function AuctionResults({ auction }: { auction: AuctionType }) {
  const sold = auction.players
    .filter((player) => player.status === "SOLD")
    .sort((a, b) => (b.soldPrice ?? 0) - (a.soldPrice ?? 0));
  const unsold = auction.players.filter((player) => player.status === "UNSOLD");
  const teamNames = new Map(auction.teams.map(({ id, name }) => [id, name]));

  return (
    <div className="flex flex-col gap-gutter-lg">
      <SectionCard
        title="Top 5 bids"
        icon={Medal}
        action={
          <a href={ROUTES.auctions.results(auction.id)} download className={buttonVariants()}>
            <Download aria-hidden />
            Download Excel
          </a>
        }
      >
        {sold.length === 0 ? (
          <p className="p-gutter-xl text-center type-body text-on-surface-variant">Nobody has been sold yet.</p>
        ) : (
          <ol className="divide-y divide-outline-variant">
            {sold.slice(0, 5).map((player, index) => (
              <li key={player.id} className="flex items-center gap-gutter-md px-gutter-lg py-gutter-md">
                <span className="badge badge-gold shrink-0 tabular-nums">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block type-title-md wrap-break-word text-on-surface">{player.name}</span>
                  <span className="block text-label-sm text-on-surface-variant">{teamNames.get(player.teamId ?? 0)}</span>
                </span>
                <span className="type-mono text-primary">{rupees(player.soldPrice ?? 0)}</span>
              </li>
            ))}
          </ol>
        )}
      </SectionCard>

      <SectionCard title="Players by team" icon={Shield}>
        {auction.teams.length === 0 ? (
          <p className="p-gutter-xl text-center type-body text-on-surface-variant">No teams yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-gutter-lg p-gutter-lg md:grid-cols-2">
            {auction.teams.map((team) => (
              <section key={team.id} aria-label={team.name} className="rounded-xl border border-outline-variant">
                <div className="flex items-center gap-gutter-md border-b border-outline-variant p-gutter-md">
                  <TeamLogo name={team.name} logo={team.logo} />
                  <div className="min-w-0">
                    <h3 className="type-title-md wrap-break-word text-on-surface">{team.name}</h3>
                    <p className="text-label-sm tabular-nums text-on-surface-variant">
                      {pluralise(team.players, "player")} · {rupees(team.spent)} spent · {rupees(team.remaining)} left
                    </p>
                  </div>
                </div>
                <ul className="divide-y divide-outline-variant">
                  {sold
                    .filter((player) => player.teamId === team.id)
                    .map((player) => (
                      <li key={player.id} className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-gutter-xs">
                        <span className="min-w-0 flex-1 type-body wrap-break-word text-on-surface">{player.name}</span>
                        <span className="flex items-center gap-gutter-sm">
                          <span className="type-mono text-on-surface-variant">
                            {rupees(player.soldPrice ?? 0)}
                            {player.soldByRtm && " · RTM"}
                          </span>
                          <ReturnPlayersButton auctionId={auction.id} playerId={player.id} name={player.name} />
                        </span>
                      </li>
                    ))}
                  {team.players === 0 && (
                    <li className="p-gutter-md type-body text-on-surface-variant">No players bought yet.</li>
                  )}
                </ul>
              </section>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Unsold players"
        icon={CircleSlash}
        badge={<CountBadge>{unsold.length}</CountBadge>}
        action={unsold.length > 0 && <ReturnPlayersButton auctionId={auction.id} playerId={null} />}
      >
        {unsold.length === 0 ? (
          <p className="p-gutter-xl text-center type-body text-on-surface-variant">No unsold players.</p>
        ) : (
          <ul className="flex flex-wrap gap-gutter-sm p-gutter-lg">
            {unsold.map((player) => (
              <li key={player.id} className="badge badge-sport">
                {player.name}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
