import type { Team } from "@/types/teams/TeamTypes";

/** "Mumbai Strikers Club" → "MS". */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("") || "?";

/** "Aarav Deshmukh" → "Aarav D." */
export const shortNameOf = (name: string) => {
  const [first, last] = name.trim().split(/\s+/);
  return last ? `${first} ${last[0]!.toUpperCase()}.` : (first ?? name);
};

export const findPlayer = (team: Team, playerId: string) => team.players.find((player) => player.id === playerId);

/** The admin's short name, e.g. "Rohan K." */
export const teamAdminName = (team: Team) => {
  const admin = findPlayer(team, team.adminId);
  return admin ? shortNameOf(admin.name) : "Unknown";
};

/** The first role a player has added in this team, e.g. "Captain · Opening batter". */
export const playerStanding = (team: Team, playerId: string) =>
  team.roles.find((role) => role.playerId === playerId)?.standing;

/** URL-safe id for a team created on this device, unique among `existing`. */
export const newTeamId = (name: string, existing: readonly Team[]) => {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "team";
  let id = base;
  for (let n = 2; existing.some((team) => team.id === id); n++) id = `${base}-${n}`;
  return id;
};

export const pluralise = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/**
 * A banner the browser can load. The backend stores uploads as paths relative to its upload root
 * ("team/uuid.jpg") and doesn't serve them yet, so those are dropped; absolute, blob and static banners pass through.
 */
export const teamBannerSrc = (banner: Team["banner"] | null | undefined) =>
  typeof banner === "string" && !/^(https?:|blob:|\/)/.test(banner) ? undefined : (banner ?? undefined);
