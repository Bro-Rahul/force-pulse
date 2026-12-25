/** One flat row from `GET /sports-roles`. `parentId: null` means it's a sport (a root). */
export type SportsAndRolesTypes = {
    id: number
    name: string
    parent: string | null
    parentId: number | null
}

/** A sport or role with its nested child roles. */
export type SportsRoleNode = {
    id: number
    name: string
    children: SportsRoleNode[]
}

/** The picked roles of one sport: the sport's id and the ids of its picked roles / sub-roles. */
export type PickedSport = { sportId: number; roles: number[] };
