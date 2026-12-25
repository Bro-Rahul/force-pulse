import { EditUserProfileRequestType, UserProfileType } from "@/features/profile/types/UserProfileType";
import { SportsAndRolesTypes } from "@/common/types/SportsRolesTypes";
import { api } from "@/common/repository/api";

export const getUserProfile = (token: string) => api.get<UserProfileType>("/user/profile", { token });

/** The player's own sports and roles, as flat rows (same shape as `GET /sports-roles`). */
export const getUserSportsRoles = (token: string) => api.get<SportsAndRolesTypes[]>("/user/profile/sports-roles", { token });

export const editUserProfile = (payload: EditUserProfileRequestType, token: string) =>
    api.patch<void>("/user/profile", payload, { token });

/** Replaces the player's sports and roles with these ids (sports and roles together). */
export const editUserSportsRoles = (playerSportsRolesIds: number[], token: string) =>
    api.patch<void>("/user/profile/sports-roles", { playerSportsRolesIds }, { token });
