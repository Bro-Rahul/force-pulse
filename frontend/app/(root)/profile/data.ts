import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { ROUTES } from "@/constants/routes";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { buildSportsRolesTree } from "@/lib/sportsRolesTree";
import { api } from "@/repository/api";
import { getUserProfile, getUserSportsRoles } from "@/repository/profile/profile.repo";
import type { SportsAndRolesTypes } from "@/types/sportsAndRolesTypes";

/**
 * Server-only loaders for the profile pages. They read the session cookie, so render them inside <Suspense>.
 * Wrapped in `cache` so the banner (layout) and the page share one request each per render.
 */

/** The signed-in user's session; sends them to /login when it is missing or its backend JWT has expired. */
export const requireSessionUser = cache(async () => {
    await connection();
    const session = await getServerSession(options);
    const user = session?.user;
    if (!user?.token || isBackendTokenExpired(user.token)) redirect(ROUTES.login);
    return user;
});

export const getMyProfile = cache(async () => getUserProfile((await requireSessionUser()).token));

export const getMySportsRoles = cache(async () => getUserSportsRoles((await requireSessionUser()).token));

/** Every sport with its nested roles (public list). */
export const getSportsTree = cache(async () => {
    const rows = await api.get<SportsAndRolesTypes[]>("/sports-roles");
    return buildSportsRolesTree(rows ?? []);
});
