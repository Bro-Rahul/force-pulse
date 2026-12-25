import type { SportsAndRolesTypes } from "@/common/types/SportsRolesTypes";
import { api } from "@/common/repository/api";

/** Site admins only. */
export const listAdminSportsRoles = (token: string) => api.get<SportsAndRolesTypes[]>("/admin/sports-roles", { token });

/** Without a parent it's a new sport. Names are saved in lower case. */
export const createSportsRole = (payload: { name: string; parentId: number | null }, token: string) =>
    api.post<void>("/admin/sports-roles", payload, { token });

/** Everything below it is deleted too. */
export const deleteSportsRole = (id: number, token: string) => api.delete(`/admin/sports-roles/${id}`, { token });
