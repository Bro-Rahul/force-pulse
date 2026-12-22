"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Pencil, Tags, Trash2, Upload, UserPlus, Users } from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  deletePlayerAction,
  importPlayersAction,
  savePlayerAction,
} from "@/app/(root)/auctions/actions";
import { UserAvatar } from "@/components/common/UserAvatar";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { CountBadge, TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { BannerField } from "@/components/tournaments/BannerField";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { MAX_BANNER_BYTES } from "@/constants/tournaments";
import { useTeamAction } from "@/hooks/useTeamAction";
import { rupees } from "@/lib/auctions";
import { detailsOf } from "@/lib/auctionStage";
import { pluralise } from "@/lib/teams";
import { uploadSrc } from "@/lib/tournaments";
import type { AuctionPlayerType, AuctionType } from "@/types/auctions/AuctionApiTypes";
import { ConfirmButton } from "./ConfirmButton";
import { MoneyField } from "./MoneyField";
import { PlayerFields } from "./PlayerFields";
import { PlayerStatusBadge } from "./PlayerStatusBadge";

export function AuctionPlayers({ auction }: { auction: AuctionType }) {
  const [added, setAdded] = useState(0);

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <div className="flex flex-col gap-gutter-lg">
        <ImportPlayers auctionId={auction.id} />
        <Categories auction={auction} />
        <PlayerFields key={JSON.stringify(auction.playerFields)} auction={auction} />
        <TeamSectionCard title="Add one player" icon={UserPlus}>
          <PlayerForm
            key={added}
            auction={auction}
            autoFocus={added > 0}
            onSaved={() => setAdded((count) => count + 1)}
          />
        </TeamSectionCard>
      </div>
      <div className="lg:col-span-2">
        <PlayerList auction={auction} />
      </div>
    </div>
  );
}

function ImportPlayers({ auctionId }: { auctionId: number }) {
  const { pending, run } = useTeamAction();
  const [error, setError] = useState("");

  function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    // Cleared so the same file can be chosen again once it's fixed.
    input.value = "";
    if (!file) return;
    if (file.size > MAX_BANNER_BYTES) {
      setError("Choose a file of 1 MB or less");
      return;
    }
    const data = new FormData();
    data.append("file", file);
    setError("");
    run(
      async () => {
        const result = await importPlayersAction(auctionId, data);
        // A list of mistakes is too long for a toast, so it's shown below the button.
        return result.ok ? result : { ...result, detail: result.message, message: "No players were added." };
      },
      {
        success: "Players added.",
        onFailure: ({ detail }) => setError(detail),
      },
    );
  }

  return (
    <TeamSectionCard title="Upload a list" icon={FileSpreadsheet} description="Excel (.xlsx) or CSV.">
      <div className="flex flex-col gap-gutter-md p-gutter-lg">
        <p className="type-body text-on-surface-variant">
          Fill in the sample file, one player per row, then upload it. New categories are created for you, and
          the sample has a column for each player field.
        </p>
        <div className="flex flex-wrap gap-gutter-sm">
          <a href={ROUTES.auctions.playerTemplate(auctionId)} download className={buttonVariants({ variant: "outline" })}>
            <Download aria-hidden />
            Sample file
          </a>
          {/* The input sits inside its label so the focus ring shows on the visible control. */}
          <label
            className={buttonVariants({
              className: `cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-primary ${pending ? "pointer-events-none opacity-50" : ""}`,
            })}
          >
            <Upload aria-hidden />
            {pending ? "Uploading…" : "Upload players"}
            <input
              type="file"
              name="file"
              accept=".xlsx,.csv"
              disabled={pending}
              className="sr-only"
              onChange={(event) => upload(event.currentTarget)}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-error-container p-gutter-md text-body-md text-on-error-container">
            {error}
          </p>
        )}
      </div>
    </TeamSectionCard>
  );
}

function Categories({ auction }: { auction: AuctionType }) {
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    run(() => createCategoryAction(auction.id, data), {
      success: "Category added.",
      onSuccess: () => {
        setErrors({});
        form.reset();
      },
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <TeamSectionCard title="Categories" icon={Tags} description="Groups with their own base price, like Icon or Bowler.">
      {auction.categories.length > 0 && (
        <ul className="divide-y divide-outline-variant border-b border-outline-variant">
          {auction.categories.map((category) => (
            <li key={category.id} className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-sm">
              <span className="min-w-0 type-label wrap-break-word text-on-surface">{category.name}</span>
              <span className="flex items-center gap-gutter-sm">
                <span className="type-mono text-on-surface-variant">{rupees(category.basePrice)}</span>
                <ConfirmButton
                  label={`Remove ${category.name}`}
                  variant="ghost"
                  size="icon"
                  confirmText="Remove"
                  pending={pending}
                  onConfirm={() =>
                    run(() => deleteCategoryAction(auction.id, category.id), {
                      success: `${category.name} removed. Its players are still in the auction.`,
                    })
                  }
                >
                  <Trash2 aria-hidden />
                </ConfirmButton>
              </span>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} noValidate aria-busy={pending} className="flex flex-col gap-gutter-md p-gutter-lg">
        <TextField label="Category name" name="name" required maxLength={50} placeholder="Icon" error={errors.name} />
        <MoneyField label="Base price (₹)" name="basePrice" required error={errors.basePrice} />
        <Button type="submit" variant="outline" disabled={pending} className="self-end">
          Add category
        </Button>
      </form>
    </TeamSectionCard>
  );
}

function PlayerList({ auction }: { auction: AuctionType }) {
  const { pending, run } = useTeamAction();
  const [editing, setEditing] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const teamCodes = new Map(auction.teams.map(({ id, shortCode }) => [id, shortCode]));
  const categoryNames = new Map(auction.categories.map(({ id, name }) => [id, name]));
  const term = search.trim().toLowerCase();
  const shown = auction.players.filter((player) => player.name.toLowerCase().includes(term));

  return (
    <TeamSectionCard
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
                  <PlayerPhoto player={player} />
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
    </TeamSectionCard>
  );
}

const PlayerPhoto = ({ player }: { player: AuctionPlayerType }) => (
  <UserAvatar name={player.name} src={uploadSrc(player.photo)} />
);

type PlayerFormProps = {
  auction: AuctionType;
  player?: AuctionPlayerType;
  autoFocus?: boolean;
  onSaved: () => void;
  onCancel?: () => void;
};

function PlayerForm({ auction, player, autoFocus, onSaved, onCancel }: PlayerFormProps) {
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => savePlayerAction(auction.id, player?.id ?? null, data), {
      success: player ? "Player saved." : "Player added.",
      onSuccess: onSaved,
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={pending} className="flex flex-col gap-gutter-md p-gutter-lg">
      <TextField
        label="Player name"
        name="name"
        required
        maxLength={100}
        autoFocus={autoFocus}
        defaultValue={player?.name}
        error={errors.name}
      />
      <SelectField
        label="Category"
        name="categoryId"
        placeholder="Choose a category"
        options={[
          { value: "none", label: "No category" },
          ...auction.categories.map(({ id, name }) => ({ value: String(id), label: name })),
        ]}
        defaultValue={String(player?.categoryId ?? "none")}
      />
      <TextField
        label="Role"
        name="role"
        maxLength={50}
        defaultValue={player?.role ?? undefined}
        placeholder="All-rounder"
        error={errors.role}
      />
      <MoneyField
        label="Base price (₹)"
        name="basePrice"
        defaultValue={player?.basePrice}
        hint={`Leave empty to use the category's price, or ${rupees(auction.basePrice)}.`}
        error={errors.basePrice}
      />
      {auction.rtmCards > 0 && (
        <SelectField
          label="Previous team (can use RTM)"
          name="previousTeamId"
          placeholder="Choose a team"
          options={[
            { value: "none", label: "None" },
            ...auction.teams.map(({ id, name }) => ({ value: String(id), label: name })),
          ]}
          defaultValue={String(player?.previousTeamId ?? "none")}
        />
      )}
      {auction.playerFields.length > 0 && (
        <fieldset className="grid grid-cols-2 gap-gutter-md">
          <legend className="mb-gutter-xs type-label text-on-surface">Player details (optional)</legend>
          {auction.playerFields.map(({ key, label }) => (
            <TextField
              key={key}
              label={label}
              name={`detail:${key}`}
              maxLength={40}
              defaultValue={key ? player?.details[key] : undefined}
            />
          ))}
        </fieldset>
      )}
      <BannerField
        label={player ? "Replace photo (optional)" : "Photo (optional)"}
        name="photo"
        hint="PNG, JPG or WebP, up to 1 MB"
        error={errors.photo}
        onError={(photo) => setErrors((current) => ({ ...current, photo }))}
      />
      <div className="flex flex-wrap justify-end gap-gutter-sm">
        {onCancel && (
          <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : player ? "Save player" : "Add player"}
        </Button>
      </div>
    </form>
  );
}
