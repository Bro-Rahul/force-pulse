"use client";

import { useState } from "react";
import { Pencil, Trash2, Users } from "lucide-react";
import { deletePlayerAction } from "@/features/auctions/actions";
import { PlayerStatusBadge } from "@/features/auctions/components/PlayerStatusBadge";
import { ConfirmButton } from "@/common/components/ConfirmButton";
import { TextField } from "@/common/components/form/FormField";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { UserAvatar } from "@/common/components/UserAvatar";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { detailsOf } from "@/features/auctions/services/auctionStage.service";
import { rupees } from "@/common/services/money.service";
import { pluralise } from "@/common/services/text.service";
import { uploadSrc } from "@/common/services/uploads.service";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { PlayerForm } from "./PlayerForm";

export function PlayerList({ auction }: { auction: AuctionType }) {
  const { pending, run } = useServerAction();
  const [editing, setEditing] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const teamCodes = new Map(auction.teams.map(({ id, shortCode }) => [id, shortCode]));
  const categoryNames = new Map(auction.categories.map(({ id, name }) => [id, name]));
  const term = search.trim().toLowerCase();
  const shown = auction.players.filter((player) => player.name.toLowerCase().includes(term));

  return (
    <SectionCard
      title="Players"
      icon={Users}
      badge={<CountBadge>{pluralise(auction.players.length, "player")}</CountBadge>}
    >
      {auction.players.length === 0 ? (
        <p className="p-gutter-xl text-center type-body text-on-surface-variant">
          No players yet. Upload a list, or add them one by one.
        </p>
      ) : (
        <>
          <div className="border-b border-outline-variant p-gutter-lg">
            <TextField
              label="Find a player"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          {shown.length === 0 && (
            <p className="p-gutter-xl text-center type-body text-on-surface-variant">No player has that name.</p>
          )}
          <ul className="divide-y divide-outline-variant">
            {shown.map((player) =>
              editing === player.id ? (
                <li key={player.id}>
                  <PlayerForm
                    auction={auction}
                    player={player}
                    autoFocus
                    onSaved={() => setEditing(null)}
                    onCancel={() => setEditing(null)}
                  />
                </li>
              ) : (
                <li key={player.id} className="flex flex-wrap items-center gap-gutter-md px-gutter-lg py-gutter-sm">
                  <UserAvatar name={player.name} src={uploadSrc(player.photo)} />
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="type-title-md wrap-break-word text-on-surface">{player.name}</p>
                    <p className="text-label-sm tabular-nums text-on-surface-variant">
                      {[player.categoryId && categoryNames.get(player.categoryId), player.role, rupees(player.basePrice)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="text-label-sm wrap-break-word tabular-nums text-on-surface-variant">
                      {[
                        ...detailsOf(player, auction.playerFields).map(({ label, value }) => `${label} ${value}`),
                        player.previousTeamId && `Previous team ${teamCodes.get(player.previousTeamId)}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <PlayerStatusBadge player={player} teams={auction.teams} />
                  <div className="flex gap-gutter-xs">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${player.name}`}
                      onClick={() => setEditing(player.id)}
                    >
                      <Pencil aria-hidden />
                    </Button>
                    <ConfirmButton
                      label={`Remove ${player.name}`}
                      variant="ghost"
                      size="icon"
                      confirmText="Remove"
                      pending={pending}
                      onConfirm={() =>
                        run(() => deletePlayerAction(auction.id, player.id), { success: `${player.name} removed.` })
                      }
                    >
                      <Trash2 aria-hidden />
                    </ConfirmButton>
                  </div>
                </li>
              ),
            )}
          </ul>
        </>
      )}
    </SectionCard>
  );
}
