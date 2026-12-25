import type { HostDesignType, LiveDesignType } from "@/features/auctions/types/AuctionApiTypes";

/** Colours an organiser can start from. They're saved with the auction, so they aren't design tokens. */
export const SCREEN_THEMES = [
  { name: "Force Pulse green", background: "#00341d", accent: "#fdbf4a" },
  { name: "Navy and gold", background: "#1b2654", accent: "#facc15" },
  { name: "Midnight blue", background: "#020617", accent: "#38bdf8" },
  { name: "Crimson and gold", background: "#7f1d1d", accent: "#f59e0b" },
  { name: "Broadcast teal", background: "#0a1f3d", accent: "#2ee6d6" },
];

export const HOST_DESIGNS: Record<HostDesignType, { name: string; text: string }> = {
  TEAM_WALL: { name: "Team wall", text: "Player and price, with every team listed beside them." },
  BROADCAST: { name: "Broadcast", text: "Player and a very large price, with every team along the bottom." },
  PLAYER_CARD: { name: "Player card", text: "A large photo and the player's details, without the teams." },
};

export const LIVE_DESIGNS: Record<LiveDesignType, { name: string; text: string }> = {
  LOWER_THIRD: { name: "Lower third", text: "A bar along the bottom." },
  SIDE_CARD: { name: "Side card", text: "A tall card on the right, leaving the stage visible." },
  SCORE_BUG: { name: "Score bug", text: "A small badge in the corner, showing only the player and the bid." },
  FULL_CARD: { name: "Full card", text: "A large card in the middle, for breaks or bringing on a player." },
};

export const MAX_BID_STEPS = 10;
export const MAX_PLAYER_FIELDS = 20;
