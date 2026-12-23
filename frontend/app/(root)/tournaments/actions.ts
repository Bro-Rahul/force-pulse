"use server";

import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { todayInIndia } from "@/lib/tournaments";
import { ApiError } from "@/repository/apiErrors";
import { registerTeam } from "@/repository/tournaments/tournaments.repo";
import type { RegisterTeamRequestType } from "@/types/tournaments/TournamentApiTypes";

type Failure = { ok: false; code: string; message: string; errors?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Registers a new team. Player errors are keyed like the backend's: "playersList[0].email". */
export async function registerTeamAction(
  tournamentSlug: string,
  categorySlug: string,
  request: RegisterTeamRequestType,
): Promise<{ ok: true; teamSlug: string } | Failure> {
  const teamName = request.teamName.trim();
  const playersList = request.playersList.map(({ email, username, gender, dateOfBirth }) => ({
    email: email.trim(),
    username: username.trim(),
    gender,
    dateOfBirth,
  }));

  const errors: Record<string, string> = {};
  if (!teamName) errors.teamName = "Enter a team name";
  else if (teamName.length > 60) errors.teamName = "Use 60 characters or fewer";
  const emails = new Set<string>();
  playersList.forEach((player, index) => {
    const key = (field: string) => `playersList[${index}].${field}`;
    const email = player.email.toLowerCase();
    if (!player.username) errors[key("username")] = "Enter their name";
    if (!EMAIL.test(email)) errors[key("email")] = "Enter a valid email address";
    else if (emails.has(email)) errors[key("email")] = "Another player has this email";
    emails.add(email);
    if (!player.gender) errors[key("gender")] = "Choose a gender";
    if (!player.dateOfBirth) errors[key("dateOfBirth")] = "Enter their date of birth";
    else if (player.dateOfBirth >= todayInIndia()) errors[key("dateOfBirth")] = "Enter a date in the past";
  });
  if (Object.keys(errors).length > 0) {
    return { ok: false, code: "VALIDATION_ERROR", message: "Check the highlighted fields", errors };
  }

  const token = (await getServerSession(options))?.user?.token;
  if (!token || isBackendTokenExpired(token)) {
    return { ok: false, code: "SESSION_EXPIRED", message: "Your session has expired. Sign in again to continue." };
  }
  try {
    const { teamSlug } = await registerTeam(tournamentSlug, categorySlug, { teamName, playersList }, token);
    return { ok: true, teamSlug };
  } catch (err) {
    if (!(err instanceof ApiError)) {
      return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
    }
    if (err.code === "NETWORK_ERROR") {
      return { ok: false, code: err.code, message: "Can't reach the server. Try again in a moment." };
    }
    if (err.code === "TEAM_NAME_TAKEN") {
      const message = "This team name is already taken";
      return { ok: false, code: err.code, message, errors: { teamName: message } };
    }
    return { ok: false, code: err.code, message: err.message, errors: err.fieldErrors };
  }
}
