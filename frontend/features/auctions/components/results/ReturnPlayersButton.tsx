"use client";

import { RotateCcw } from "lucide-react";
import { returnPlayersAction } from "@/features/auctions/actions";
import { useServerAction } from "@/common/hooks/useServerAction";
import { ConfirmButton } from "@/common/components/ConfirmButton";

/** Puts one player, or every unsold player when `playerId` is null, back in the queue. */
export function ReturnPlayersButton({ auctionId, playerId, name }: { auctionId: number; playerId: number | null; name?: string }) {
  const { pending, run } = useServerAction();
  const one = playerId !== null;
  return (
    <ConfirmButton
      variant={one ? "ghost" : "outline"}
      size={one ? "icon" : undefined}
      label={one ? `Put ${name} back in the queue` : undefined}
      confirmText={one ? "Put back" : "Yes, put them back"}
      pending={pending}
      onConfirm={() => run(() => returnPlayersAction(auctionId, playerId), { success: "Back in the queue." })}
    >
      <RotateCcw aria-hidden />
      {!one && "Put all back in the queue"}
    </ConfirmButton>
  );
}
