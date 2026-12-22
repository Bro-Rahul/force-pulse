import type { StaticImageData } from "next/image";

export type TeamSport = "Cricket" | "Football" | "Badminton" | "Pickleball";

/** What the signed-in user can do in a team: the Team Admin edits the profile and squad, a player only their own roles. */
export type TeamAccess = "admin" | "player";

export type TeamPlayer = {
  id: string;
  name: string;
  handle: string;
  /** Not sent by the backend yet. */
  sport?: TeamSport;
};

/** One sport-specific role a player has added for themselves ("Captain · Opening batter", jersey #18…). */
export type TeamPlayerRole = {
  id: string;
  playerId: string;
  sport: TeamSport;
  standing: string;
  details: string;
  jersey: string;
};

export type Team = {
  id: string;
  name: string;
  city: string;
  /** Display label, e.g. "Multi-sport (Cricket, Football, Badminton)". */
  sportsLabel: string;
  bio: string;
  /** Static import, or an object URL for a banner picked on this device. Missing → the default stadium image. */
  banner?: StaticImageData | string;
  adminId: string;
  players: TeamPlayer[];
  roles: TeamPlayerRole[];
};
