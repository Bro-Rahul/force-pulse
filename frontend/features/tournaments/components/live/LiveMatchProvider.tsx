"use client";

import { createContext, useContext } from "react";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";
import { useLiveMatch } from "@/features/tournaments/hooks/useLiveMatch";
import { eventRows, type EventRowType } from "@/features/tournaments/services/footballScoring.service";
import type { LiveMatchType } from "@/features/tournaments/services/liveMatch.service";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";

export type LiveTeamType = {
  id: number;
  players: Pick<TournamentEntryType["players"][number], "memberId" | "username" | "roleName">[];
};

type SharedType = {
  tournament: { name: string; slug: string; venue: string | null; sportDetail: SportDetailType };
  /** Both teams' players. */
  entries: LiveTeamType[];
};

type LiveMatchContextType = SharedType & ReturnType<typeof useLiveMatch> & { rows: EventRowType[] };

const LiveMatchContext = createContext<LiveMatchContextType | null>(null);

type LiveMatchProviderProps = SharedType & {
  /** What the page was rendered with. */
  initial: LiveMatchType;
  children: React.ReactNode;
};

/** Follows the match once for the scoreboard and every tab, so changing tabs keeps the connection. */
export function LiveMatchProvider({ initial, tournament, entries, children }: LiveMatchProviderProps) {
  const live = useLiveMatch(initial.match.id, initial);
  const rows = eventRows(live.events, live.match, entries);
  return <LiveMatchContext value={{ ...live, rows, tournament, entries }}>{children}</LiveMatchContext>;
}

export function useLiveBoard() {
  const board = useContext(LiveMatchContext);
  if (!board) throw new Error("useLiveBoard needs a LiveMatchProvider");
  return board;
}
