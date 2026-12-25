import type { SelectOption } from "@/common/types/FormTypes";
import type { PickedSport, SportsAndRolesTypes, SportsRoleNode } from "@/common/types/SportsRolesTypes";
import { roleLabel } from "./text.service";

/**
 * Turns the flat list into a tree: rows with `parentId: null` are the sports, and every other row
 * hangs under its parent (cricket → batter → left handed). Linked by id, because names repeat
 * (football and pickleball both have a "defender"). Order follows the API response.
 */
export function buildSportsRolesTree(rows: SportsAndRolesTypes[]): SportsRoleNode[] {
    const childrenOf = new Map<number, SportsAndRolesTypes[]>();
    for (const row of rows) {
        if (row.parentId === null) continue;
        childrenOf.set(row.parentId, [...(childrenOf.get(row.parentId) ?? []), row]);
    }

    // `ancestors` stops bad data (a row that is its own ancestor) from looping forever.
    const toNode = ({ id, name }: SportsAndRolesTypes, ancestors: Set<number>): SportsRoleNode => {
        const next = new Set(ancestors).add(id);
        return {
            id,
            name,
            children: (childrenOf.get(id) ?? []).filter((c) => !next.has(c.id)).map((c) => toNode(c, next)),
        };
    };

    return rows.filter((r) => r.parentId === null).map((r) => toNode(r, new Set()));
}

/** Every id below this node (used to clear sub-roles when a role is deselected). */
export function descendantIds(node: SportsRoleNode): number[] {
    return node.children.flatMap((child) => [child.id, ...descendantIds(child)]);
}

/** Adds or removes a role for a sport. Removing a role also removes its sub-roles; a sport with no roles left is dropped. */
export function toggleRole(picked: PickedSport[], sportId: number, role: SportsRoleNode): PickedSport[] {
    const current = picked.find((s) => s.sportId === sportId)?.roles ?? [];
    const roles = current.includes(role.id)
        ? current.filter((id) => id !== role.id && !descendantIds(role).includes(id))
        : [...current, role.id];
    const others = picked.filter((s) => s.sportId !== sportId);
    return roles.length ? [...others, { sportId, roles }] : others;
}

/** Groups a flat list of saved sport/role ids by sport, keeping only ids that exist in the tree. */
export function pickedFromIds(ids: number[], sports: SportsRoleNode[]): PickedSport[] {
    const saved = new Set(ids);
    return sports.flatMap((sport) => {
        const roles = descendantIds(sport).filter((id) => saved.has(id));
        return roles.length ? [{ sportId: sport.id, roles }] : [];
    });
}

/** What the backend stores: each sport itself plus every picked role / sub-role. */
export function pickedToIds(picked: PickedSport[]): number[] {
    return [...new Set(picked.flatMap(({ sportId, roles }) => [sportId, ...roles]))];
}

/**
 * Readable labels for the picked roles of one sport, one per deepest pick:
 * batter + left handed + bowler → ["batter · left handed", "bowler"].
 */
export function pickedRoleLabels(sport: SportsRoleNode, roleIds: number[]): string[] {
    const picked = new Set(roleIds);
    const walk = (node: SportsRoleNode, path: string[]): string[] => {
        if (!picked.has(node.id)) return [];
        const next = [...path, node.name];
        const deeper = node.children.flatMap((child) => walk(child, next));
        return deeper.length ? deeper : [next.join(" · ")];
    };
    return sport.children.flatMap((child) => walk(child, []));
}

/** Every role below these, each sub-role after its parent: "Defender", "Defender · centre back"… */
export const nestedRoleOptions = (nodes: SportsRoleNode[], path: string[] = []): SelectOption[] =>
  nodes.flatMap((node) => {
    const names = [...path, node.name];
    return [{ value: String(node.id), label: roleLabel(names.join(" · ")) }, ...nestedRoleOptions(node.children, names)];
  });
