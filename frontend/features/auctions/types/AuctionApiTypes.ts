import type { SportType } from "@/features/tournaments/types/TournamentApiTypes";

/** Money is in whole rupees everywhere. */

/** From this bid upwards, each new bid adds `step`. */
export type BidStepType = { from: number; step: number };

export type LiveStatusType = "IDLE" | "BIDDING" | "SOLD" | "UNSOLD";
export type OverlayViewType = "PLAYER" | "TEAMS";

/** The steps of Right to Match: may the previous team match, one final bid for the winner, will they match that. */
export type RtmStageType = "OFFER" | "FINAL_BID" | "MATCH";

/** An extra detail kept about each player, like Age. A new one gets its key when it's saved. */
export type PlayerFieldType = { key: string | null; label: string; onHost: boolean; onLive: boolean };

export type HostDesignType = "BROADCAST" | "TEAM_WALL" | "PLAYER_CARD";
export type LiveDesignType = "LOWER_THIRD" | "SIDE_CARD" | "SCORE_BUG" | "FULL_CARD";

/** How the three live screens look. Colours are "#rrggbb". */
export type ScreenLayoutType = {
  background: string;
  accent: string;
  control: { queueOnRight: boolean; showPurses: boolean };
  host: { design: HostDesignType; photo: boolean; details: boolean; recentBids: boolean };
  live: {
    design: LiveDesignType;
    photo: boolean;
    details: boolean;
    stamp: boolean;
    purseTicker: boolean;
    greenScreen: boolean;
  };
};

export type AuctionSummaryType = {
  id: number;
  name: string;
  sport: SportType;
  tournamentName: string | null;
  teams: number;
  players: number;
  sold: number;
};

export type AuctionRequestType = {
  name: string;
  sport: SportType;
  tournamentId: number | null;
  purse: number;
  minPlayers: number;
  maxPlayers: number;
  basePrice: number;
  /** How many times each team may use Right to Match; 0 turns it off. */
  rtmCards: number;
  bidSteps: BidStepType[];
};

export type AuctionTeamType = {
  id: number;
  name: string;
  shortCode: string;
  logo: string | null;
  spent: number;
  remaining: number;
  players: number;
  /** The most this team may bid now, keeping enough back to fill its squad. 0 when it's full. */
  maxBid: number;
  rtmLeft: number;
};

export type AuctionCategoryType = { id: number; name: string; basePrice: number };

export type AuctionPlayerType = {
  id: number;
  name: string;
  categoryId: number | null;
  role: string | null;
  photo: string | null;
  basePrice: number;
  status: "PENDING" | "SOLD" | "UNSOLD";
  teamId: number | null;
  soldPrice: number | null;
  soldByRtm: boolean;
  /** May use Right to Match on this player. */
  previousTeamId: number | null;
  /** Values by player field key. */
  details: Record<string, string>;
};

export type AuctionType = AuctionRequestType & {
  id: number;
  tournamentName: string | null;
  playerFields: PlayerFieldType[];
  layout: ScreenLayoutType;
  overlayToken: string;
  overlayView: OverlayViewType;
  status: LiveStatusType;
  currentPlayerId: number | null;
  /** The lowest amount the next bid can be; null when nobody is on the block. */
  nextBid: number | null;
  /** What the auctioneer asks for, at least nextBid. The next team to bid pays this. */
  asking: number | null;
  /** One bid step either side of `asking`; null when it can't go there. */
  raiseTo: number | null;
  lowerTo: number | null;
  /** Null unless Right to Match is being decided. */
  rtmStage: RtmStageType | null;
  /** The team with a Right to Match card for the current player. */
  rtmTeamId: number | null;
  rtmCanMatch: boolean;
  /** Bids for the current player, newest first. */
  bids: { teamId: number; amount: number }[];
  teams: AuctionTeamType[];
  categories: AuctionCategoryType[];
  players: AuctionPlayerType[];
};

export type AuctionCommandType =
  | { action: "SELECT_PLAYER" | "RETURN_PLAYER"; playerId: number }
  | { action: "BID"; teamId: number; amount: number }
  /** Changes the asking price on every screen. */
  | { action: "ASK"; amount: number }
  /** The amount is the winner's final bid, in that step only. */
  | { action: "RTM_YES"; amount?: number }
  | { action: "RTM_NO" | "UNDO" | "SOLD" | "UNSOLD" | "RETURN_ALL_UNSOLD" }
  | { action: "SWITCH_OVERLAY"; overlayView: OverlayViewType };

export type OverlayTeamType = Pick<AuctionTeamType, "id" | "name" | "shortCode" | "logo" | "remaining" | "players"> & {
  maxPlayers: number;
};

/** What the broadcast overlay gets on every change. */
export type OverlayType = {
  auctionName: string;
  view: OverlayViewType;
  status: LiveStatusType;
  player: (Pick<AuctionPlayerType, "id" | "name" | "role" | "photo" | "basePrice"> & {
        category: string | null;
        details: { label: string; value: string }[];
      })
    | null;
  currentBid: number | null;
  asking: number | null;
  leadingTeam: OverlayTeamType | null;
  soldByRtm: boolean;
  rtm: { stage: RtmStageType; team: OverlayTeamType } | null;
  teams: OverlayTeamType[];
  look: { background: string; accent: string; live: ScreenLayoutType["live"] };
};

/** The `details` part when a team is added or changed. */
export type AuctionTeamRequestType = { name: string; shortCode: string };

/** The `details` part when a player is added or changed. */
export type AuctionPlayerRequestType = {
  name: string;
  categoryId: number | null;
  role: string | null;
  /** Null uses the category's price, or else the auction's lowest. */
  basePrice: number | null;
  previousTeamId: number | null;
  /** Values by player field key. */
  details: Record<string, string>;
};
