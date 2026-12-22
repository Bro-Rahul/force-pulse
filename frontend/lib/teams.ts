import type { SportsRoleNode } from "@/types/sportsAndRolesTypes";
import type { SportType } from "@/types/tournaments/TournamentApiTypes";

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

export const pluralise = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** The backend stores role names in lower case: "goalkeeper" → "Goalkeeper". */
export const roleLabel = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

export type RoleOption = { value: string; label: string };

/** A sport's roles as select options, each sub-role after its parent: "Defender", "Defender · centre back"… */
export function roleOptions(tree: SportsRoleNode[], sport: SportType | null): RoleOption[] {
  const walk = (nodes: SportsRoleNode[], path: string[]): RoleOption[] =>
    nodes.flatMap((node) => {
      const names = [...path, node.name];
      return [{ value: String(node.id), label: roleLabel(names.join(" · ")) }, ...walk(node.children, names)];
    });
  const root = tree.find((node) => node.name.toUpperCase() === sport);
  return root ? walk(root.children, []) : [];
}
