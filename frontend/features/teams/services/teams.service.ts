import { nestedRoleOptions } from "@/common/services/sportsRoles.service";
import type { SelectOption } from "@/common/types/FormTypes";
import type { SportsRoleNode } from "@/common/types/SportsRolesTypes";
import type { SportType } from "@/features/tournaments/types/TournamentApiTypes";

/** One sport's roles as select options. */
export function roleOptions(tree: SportsRoleNode[], sport: SportType | null): SelectOption[] {
  const root = tree.find((node) => node.name.toUpperCase() === sport);
  return root ? nestedRoleOptions(root.children) : [];
}
