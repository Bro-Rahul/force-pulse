"use client";

import { Mic } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabMessage } from "@/common/components/TabStates";
import { cn } from "@/common/lib/utils";
import { commentaryText, timelineTime } from "@/features/tournaments/services/liveBoard.service";
import { useLiveBoard } from "./LiveMatchProvider";

const LATEST = 6;

/** The latest events as sentences. */
export function LiveCommentary() {
  const { rows } = useLiveBoard();

  return (
    <SectionCard tinted title="Live commentary" icon={Mic}>
      {rows.length === 0 ? (
        <TabMessage>Nothing has happened yet.</TabMessage>
      ) : (
        <ul className="divide-y divide-outline-variant">
          {rows.slice(0, LATEST).map((row) => (
            <li key={row.id} className="flex flex-col gap-1 p-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="type-mono text-primary">{timelineTime(row)}</span>
                <span className={cn("badge", row.tone)}>{row.label}</span>
              </div>
              <p className="type-body wrap-break-word text-on-surface">{commentaryText(row)}</p>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
