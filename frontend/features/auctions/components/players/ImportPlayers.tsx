"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { importPlayersAction } from "@/features/auctions/actions";
import { SectionCard } from "@/common/components/SectionCard";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { MAX_BANNER_BYTES } from "@/common/constants/forms";
import { useServerAction } from "@/common/hooks/useServerAction";

export function ImportPlayers({ auctionId }: { auctionId: number }) {
  const { pending, run } = useServerAction();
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
    setError("");
    run(
      async () => {
        const result = await importPlayersAction(auctionId, file);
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
    <SectionCard title="Upload a list" icon={FileSpreadsheet} description="Excel (.xlsx) or CSV.">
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
    </SectionCard>
  );
}
