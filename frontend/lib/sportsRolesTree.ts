import type { SportsAndRolesTypes, SportsRoleNode } from "@/types/sportsAndRolesTypes";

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
