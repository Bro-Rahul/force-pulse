"use client";

import { useState } from "react";
import { ListPlus, Plus, X } from "lucide-react";
import { savePlayerFieldsAction } from "@/app/(root)/auctions/actions";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { Button } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";
import type { AuctionType, PlayerFieldType } from "@/types/auctions/AuctionApiTypes";

const MAX_FIELDS = 20;

/** Which details are kept about players, and which screens show them. Give it a new key to load saved fields. */
export function PlayerFields({ auction }: { auction: AuctionType }) {
  const { pending, run } = useTeamAction();
  const [rows, setRows] = useState(() => auction.playerFields.map((field, id) => ({ id, field })));
  const [open, setOpen] = useState(false);

  const change = (id: number, part: Partial<PlayerFieldType>) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, field: { ...row.field, ...part } } : row)));

  const removed = auction.playerFields.filter(
    ({ key, label }) =>
      !rows.some((row) => row.field.key === key) && auction.players.some((player) => key && player.details[key]) && label,
  );

  return (
    <TeamSectionCard
      title="Player fields"
      icon={ListPlus}
      description="Age, matches, strike rate and anything else you need."
      badge={<CountBadge>{auction.playerFields.length}</CountBadge>}
      action={
        <Button type="button" variant="outline" aria-expanded={open} onClick={() => setOpen((shown) => !shown)}>
          {open ? "Close" : "Edit fields"}
        </Button>
      }
    >
      {open && (
        <form
          className="flex flex-col gap-gutter-md p-gutter-lg"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => savePlayerFieldsAction(auction.id, rows.map(({ field }) => field)), { success: "Fields saved." });
          }}
        >
          <ul className="flex flex-col gap-gutter-md">
            {rows.map(({ id, field }, index) => (
              <li key={id} className="flex flex-col gap-gutter-xs">
                <div className="flex gap-gutter-xs">
                  <input
                    aria-label={`Name of field ${index + 1}`}
                    value={field.label}
                    maxLength={30}
                    required
                    placeholder="Village"
                    // A row that was just added.
                    autoFocus={field.key === null}
                    onChange={(event) => change(id, { label: event.target.value })}
                    className="h-10 min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md text-on-surface focus:border-primary focus:outline-2 focus:outline-primary/20"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${field.label || "field"}`}
                    onClick={() => setRows((current) => current.filter((row) => row.id !== id))}
                  >
                    <X aria-hidden />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-gutter-md text-body-md text-on-surface-variant">
                  <label className="inline-flex items-center gap-gutter-xs">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={field.onHost}
                      onChange={(event) => change(id, { onHost: event.target.checked })}
                    />
                    Host screen
                  </label>
                  <label className="inline-flex items-center gap-gutter-xs">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={field.onLive}
                      onChange={(event) => change(id, { onLive: event.target.checked })}
                    />
                    Live layout
                  </label>
                </div>
              </li>
            ))}
          </ul>
          {removed.length > 0 && (
            <p role="status" className="rounded-lg bg-error-container p-gutter-md text-body-md text-on-error-container">
              Saving also deletes what you&apos;ve filled in for {removed.map(({ label }) => label).join(", ")}.
            </p>
          )}
          <div className="flex flex-wrap justify-between gap-gutter-sm">
            <Button
              type="button"
              variant="outline"
              disabled={rows.length >= MAX_FIELDS}
              onClick={() =>
                setRows((current) => [
                  ...current,
                  {
                    id: Math.max(-1, ...current.map((row) => row.id)) + 1,
                    field: { key: null, label: "", onHost: true, onLive: false },
                  },
                ])
              }
            >
              <Plus aria-hidden />
              Add a field
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save fields"}
            </Button>
          </div>
        </form>
      )}
    </TeamSectionCard>
  );
}
