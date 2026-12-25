import type { SportsAndRolesTypes } from "@/common/types/SportsRolesTypes";
import { api } from "./api";

/** Every sport and role, as flat rows (public). */
export const listSportsRoles = () => api.get<SportsAndRolesTypes[]>("/sports-roles");
