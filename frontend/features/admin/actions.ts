"use server";

import { changeBackend, invalidForm } from "@/common/lib/serverAction";
import { createSportsRole, deleteSportsRole } from "@/features/admin/repository/sportsRoles.repo";
import type { ActionResult } from "@/common/types/ActionTypes";
import { addSportsRoleValidator, type AddSportsRoleValidatorType } from "@/features/admin/validators/sportsRoleValidators";

/** The backend checks that the user is a site admin. */

export async function addSportsRoleAction(values: AddSportsRoleValidatorType): Promise<ActionResult> {
  const form = addSportsRoleValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const { name, parentId } = form.data;
  return changeBackend((token) => createSportsRole({ name, parentId: Number(parentId) || null }, token));
}

export const deleteSportsRoleAction = async (id: number) => changeBackend((token) => deleteSportsRole(id, token));
