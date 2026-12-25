"use client";

import { Cast, Copy, ExternalLink, RefreshCw } from "lucide-react";
import { resetOverlayLinkAction } from "@/features/auctions/actions";
import { TextField } from "@/common/components/form/FormField";
import { SectionCard } from "@/common/components/SectionCard";
import { Button, buttonVariants } from "@/common/components/ui/button";
import { copyLink } from "@/common/lib/copyLink";
import { useServerAction } from "@/common/hooks/useServerAction";
import { ConfirmButton } from "@/common/components/ConfirmButton";

export function AuctionOverlayLink({ auctionId, link }: { auctionId: number; link: string }) {
  const { pending, run } = useServerAction();

  return (
    <SectionCard
      title="Live layout"
      icon={Cast}
      description="Shows the player, bids and purses on top of your video, and updates by itself."
    >
      <div className="flex flex-col gap-gutter-lg p-gutter-lg">
        <TextField label="Live layout link" value={link} readOnly mono onFocus={(event) => event.currentTarget.select()} />
        <div className="flex flex-wrap gap-gutter-sm">
          <Button type="button" onClick={() => copyLink(link)}>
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
    </SectionCard>
  );
}
