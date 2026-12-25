"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { Categories } from "./Categories";
import { ImportPlayers } from "./ImportPlayers";
import { PlayerFields } from "./PlayerFields";
import { PlayerForm } from "./PlayerForm";
import { PlayerList } from "./PlayerList";

export function AuctionPlayers({ auction }: { auction: AuctionType }) {
  const [added, setAdded] = useState(0);

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <div className="flex flex-col gap-gutter-lg">
        <ImportPlayers auctionId={auction.id} />
        <Categories auction={auction} />
        <PlayerFields key={JSON.stringify(auction.playerFields)} auction={auction} />
        <SectionCard title="Add one player" icon={UserPlus}>
          <PlayerForm
            key={added}
            auction={auction}
            autoFocus={added > 0}
            onSaved={() => setAdded((count) => count + 1)}
          />
        </SectionCard>
      </div>
      <div className="lg:col-span-2">
        <PlayerList auction={auction} />
      </div>
    </div>
  );
}
