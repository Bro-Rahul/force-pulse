"use server";

import { getServerSession } from "next-auth";
import { refresh } from "next/cache";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { ApiError } from "@/repository/apiErrors";
import { createTeam } from "@/repository/teams/teams.repo";

export type TeamActionResult =
  | { ok: true }
  | { ok: false; code: string; message: string; errors?: Record<string, string> };

/** POST /teams with the form's name, address, bio and optional banner. Refreshes the page so "My teams" shows it. */
export async function createTeamAction(formData: FormData): Promise<TeamActionResult> {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const payload = { name: text("name"), address: text("address"), teamBio: text("teamBio") };

  const errors: Record<string, string> = {};
  if (!payload.name) errors.name = "Enter a team name";
  if (!payload.address) errors.address = "Enter the city or home ground";
  if (!payload.teamBio) errors.teamBio = "Add a short team bio";
  if (Object.keys(errors).length > 0) {
    return { ok: false, code: "VALIDATION_ERROR", message: "Fill in the required fields", errors };
  }

  const session = await getServerSession(options);
  const token = session?.user?.token;
  if (!token || isBackendTokenExpired(token)) {
    return { ok: false, code: "SESSION_EXPIRED", message: "Your session has expired. Sign in again to create a team." };
  }

  const banner = formData.get("teamBanner");
  try {
    await createTeam(payload, banner instanceof File ? banner : null, token);
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 401) {
        return { ok: false, code: "SESSION_EXPIRED", message: "Your session has expired. Sign in again to create a team." };
      }
      return { ok: false, code: err.code, message: err.message, errors: err.fieldErrors };
    }
    return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
  }

  refresh();
  return { ok: true };
}
