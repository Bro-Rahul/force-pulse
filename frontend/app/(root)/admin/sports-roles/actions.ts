"use server";

import { getServerSession } from "next-auth";
import { refresh } from "next/cache";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { createSportsRole, deleteSportsRole } from "@/repository/admin/sportsRoles.repo";
import { ApiError } from "@/repository/apiErrors";

type Result = { ok: true } | { ok: false; message: string };

/** The backend checks that the user is a site admin. */
async function change(request: (token: string) => Promise<unknown>): Promise<Result> {
  const token = (await getServerSession(options))?.user?.token;
  if (!token || isBackendTokenExpired(token)) {
    return { ok: false, message: "Your session has expired. Sign in again to continue." };
  }
  try {
    await request(token);
  } catch (err) {
    if (!(err instanceof ApiError)) return { ok: false, message: "Something went wrong. Please try again." };
    if (err.code === "NETWORK_ERROR") return { ok: false, message: "Can't reach the server. Try again in a moment." };
    return { ok: false, message: err.message };
  }
  refresh();
  return { ok: true };
}

export async function addSportsRoleAction(name: string, parentId: number | null): Promise<Result> {
  if (!name.trim()) return { ok: false, message: "Enter a name" };
  return change((token) => createSportsRole({ name: name.trim(), parentId }, token));
}

export const deleteSportsRoleAction = async (id: number) => change((token) => deleteSportsRole(id, token));
