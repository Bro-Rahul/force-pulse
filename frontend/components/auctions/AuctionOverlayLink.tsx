"use client";

import { Cast, Copy, ExternalLink, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { resetOverlayLinkAction } from "@/app/(root)/auctions/actions";
import { TextField } from "@/components/onboarding/FormField";
import { TeamSectionCard } from "@/components/teams/TeamSectionCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { useTeamAction } from "@/hooks/useTeamAction";
import { ConfirmButton } from "./ConfirmButton";

export function AuctionOverlayLink({ auctionId, link }: { auctionId: number; link: string }) {
  const { pending, run } = useTeamAction();

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied.");
    } catch {
      toast.error("Can't copy here. Select the link and copy it yourself.");
    }
  }

  return (
    <TeamSectionCard
      title="Live layout"
      icon={Cast}
      description="Shows the player, bids and purses on top of your video, and updates by itself."
    >
      <div className="flex flex-col gap-gutter-lg p-gutter-lg">
        <TextField label="Live layout link" value={link} readOnly mono onFocus={(event) => event.currentTarget.select()} />
        <div className="flex flex-wrap gap-gutter-sm">
          <Button type="button" onClick={copy}>
            <Copy aria-hidden />
            Copy link
          </Button>
          <a href={link} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>
            <ExternalLink aria-hidden />
            Open live layout
          </a>
          <ConfirmButton
            variant="outline"
            confirmText="Yes, make a new link"
            pending={pending}
            onConfirm={() =>
              run(() => resetOverlayLinkAction(auctionId), { success: "New link ready. The old one has stopped working." })
            }
          >
            <RefreshCw aria-hidden />
            New link
          </ConfirmButton>
        </div>
        <ol className="flex list-decimal flex-col gap-gutter-xs pl-gutter-lg type-body text-on-surface-variant">
          <li>In OBS, add a Browser source. StreamYard and vMix can also add a web page.</li>
          <li>Paste the link, and set the width to 1920 and the height to 1080.</li>
          <li>Place it above your camera. The background is see-through.</li>
        </ol>
        <p className="text-label-sm text-on-surface-variant">
          Anyone with this link can watch the live layout, but can&apos;t change anything. If it gets out, make a new one.
        </p>
      </div>
    </TeamSectionCard>
  );
}
