import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { ROUTES } from "@/common/constants/routes";
import { isBackendTokenExpired } from "@/common/lib/auth/backendToken";
import { options } from "@/common/lib/auth/options";
import { listSportsRoles } from "@/common/repository/sportsRoles.repo";
import { buildSportsRolesTree } from "@/common/services/sportsRoles.service";

/**
 * Server-only loaders used by several features. They read the session cookie, so render them inside <Suspense>.
 * Wrapped in `cache` so everything on a page shares one request each per render.
 */

/** The signed-in user's session; sends them to /login when it is missing or its backend JWT has expired. */
export const requireSessionUser = cache(async () => {
  await connection();
  const session = await getServerSession(options);
  const user = session?.user;
  if (!user?.token || isBackendTokenExpired(user.token)) redirect(ROUTES.login);
  return user;
});

/** Every sport with its nested roles (public list). */
export const getSportsTree = cache(async () => buildSportsRolesTree((await listSportsRoles()) ?? []));
