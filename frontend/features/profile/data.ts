import { cache } from "react";
import { requireSessionUser } from "@/common/data";
import { getUserProfile, getUserSportsRoles } from "./repository/profile.repo";

/**
 * Server-only loaders for the profile pages. They read the session cookie, so render them inside <Suspense>.
 * Wrapped in `cache` so the banner (layout) and the page share one request each per render.
 */

export const getMyProfile = cache(async () => getUserProfile((await requireSessionUser()).token));

export const getMySportsRoles = cache(async () => getUserSportsRoles((await requireSessionUser()).token));
