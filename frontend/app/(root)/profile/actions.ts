"use server";

import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { ApiError } from "@/repository/apiErrors";
import { editUserProfile, editUserSportsRoles } from "@/repository/profile/profile.repo";
import type { EditUserProfileRequestType } from "@/types/profile/UserProfileType";

export type ProfileActionResult =
    | { ok: true }
    | { ok: false; code: string; message: string; errors?: Record<string, string> };

const SESSION_EXPIRED: ProfileActionResult = {
    ok: false,
    code: "SESSION_EXPIRED",
    message: "Your session has expired. Sign in again to save your changes.",
};

/** Runs a backend call with the signed-in user's JWT. Returns a result instead of throwing (thrown messages are lost in production). */
async function withToken(call: (token: string) => Promise<unknown>): Promise<ProfileActionResult> {
    const session = await getServerSession(options);
    const token = session?.user?.token;
    if (!token || isBackendTokenExpired(token)) return SESSION_EXPIRED;

    try {
        await call(token);
        return { ok: true };
    } catch (err) {
        if (err instanceof ApiError) {
            if (err.status === 401) return SESSION_EXPIRED;
            if (err.status === 403) return { ok: false, code: err.code, message: "You don't have permission to edit this profile." };
            return { ok: false, code: err.code, message: err.message, errors: err.fieldErrors };
        }
        return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
    }
}

/** PATCH /user/profile: only the fields passed are changed. */
export async function updateProfile(payload: EditUserProfileRequestType): Promise<ProfileActionResult> {
    return withToken((token) => editUserProfile(payload, token));
}

/** PATCH /user/profile/sports-roles: replaces the player's sports and roles. */
export async function updateSportsRoles(playerSportsRolesIds: number[]): Promise<ProfileActionResult> {
    if (playerSportsRolesIds.length === 0) {
        return { ok: false, code: "VALIDATION_ERROR", message: "Select at least one sport and playing role" };
    }
    return withToken((token) => editUserSportsRoles(playerSportsRolesIds, token));
}
