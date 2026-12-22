"use server";

import { getServerSession } from "next-auth";
import { refresh } from "next/cache";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { BANNER_TYPES, MAX_BANNER_BYTES, SPORT_LABELS } from "@/constants/tournaments";
import { parseRupees } from "@/lib/auctions";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { ApiError } from "@/repository/apiErrors";
import {
  createAuction,
  createAuctionCategory,
  deleteAuction,
  deleteAuctionCategory,
  deleteAuctionPlayer,
  deleteAuctionTeam,
  importAuctionPlayers,
  resetOverlayLink,
  saveAuctionPlayer,
  saveAuctionTeam,
  saveLayout,
  savePlayerFields,
  sendCommand,
  updateAuction,
} from "@/repository/auctions/auctions.repo";
import type {
  AuctionCommandType,
  AuctionRequestType,
  AuctionType,
  PlayerFieldType,
  ScreenLayoutType,
} from "@/types/auctions/AuctionApiTypes";
import type { SportType } from "@/types/tournaments/TournamentApiTypes";

type Errors = Record<string, string>;
type ActionFailure = { ok: false; code: string; message: string; errors?: Errors };
export type AuctionActionResult = { ok: true } | ActionFailure;

const invalid = (errors: Errors): ActionFailure => ({
  ok: false,
  code: "VALIDATION_ERROR",
  message: "Check the highlighted fields",
  errors,
});

/** Calls the backend as the signed-in user, who the backend checks owns the auction. */
async function call<T>(request: (token: string) => Promise<T>): Promise<{ ok: true; data: T } | ActionFailure> {
  const user = (await getServerSession(options))?.user;
  if (!user?.token || isBackendTokenExpired(user.token)) {
    return { ok: false, code: "SESSION_EXPIRED", message: "Your session has expired. Sign in again to continue." };
  }
  try {
    return { ok: true, data: await request(user.token) };
  } catch (err) {
    if (!(err instanceof ApiError)) {
      return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
    }
    if (err.code === "NETWORK_ERROR") {
      return { ok: false, code: err.code, message: "Can't reach the server. Try again in a moment." };
    }
    return { ok: false, code: err.code, message: err.message, errors: err.fieldErrors };
  }
}

/** For changes that stay on the page: shows the new data on success. */
async function change(request: (token: string) => Promise<unknown>): Promise<AuctionActionResult> {
  const result = await call(request);
  if (!result.ok) return result;
  refresh();
  return { ok: true };
}

const textIn = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

/** The image in `key`, or null when none was chosen. Adds to `errors` when it can't be used. */
function readImage(formData: FormData, key: string, errors: Errors) {
  const file = formData.get(key);
  if (!(file instanceof File) || file.size === 0) return null;
  if (!BANNER_TYPES.includes(file.type)) errors[key] = "Choose a PNG, JPG or WebP image";
  else if (file.size > MAX_BANNER_BYTES) errors[key] = "Choose an image of 1 MB or less";
  return file;
}

const isSport = (value: string): value is SportType => Object.hasOwn(SPORT_LABELS, value);

function readAuction(formData: FormData): { payload: AuctionRequestType } | ActionFailure {
  const errors: Errors = {};
  const name = textIn(formData, "name");
  if (!name) errors.name = "Enter a name";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer";
  const sport = textIn(formData, "sport");
  if (!isSport(sport)) errors.sport = "Choose a sport";

  const money = (key: string) => {
    const amount = parseRupees(textIn(formData, key));
    if (amount === null) errors[key] = "Enter a whole amount in rupees";
    return amount ?? 0;
  };
  const count = (key: string) => {
    const value = Number(textIn(formData, key));
    if (!Number.isInteger(value) || value < 1 || value > 100) errors[key] = "Enter a number from 1 to 100";
    return value;
  };
  const purse = money("purse");
  const basePrice = money("basePrice");
  const minPlayers = count("minPlayers");
  const maxPlayers = count("maxPlayers");
  if (!errors.minPlayers && !errors.maxPlayers && maxPlayers < minPlayers) {
    errors.maxPlayers = "This can't be below the minimum";
  }

  const rtmCards = Number(textIn(formData, "rtmCards") || 0);
  if (!Number.isInteger(rtmCards) || rtmCards < 0 || rtmCards > 20) errors.rtmCards = "Enter a number from 0 to 20";

  const froms = formData.getAll("stepFrom").map(String);
  const bidSteps = formData.getAll("stepAmount").map((step, index) => ({
    // The first step always starts from 0, so its field isn't editable.
    from: index === 0 ? 0 : (parseRupees(froms[index - 1] ?? "") ?? -1),
    step: parseRupees(String(step)) ?? -1,
  }));
  if (bidSteps.length === 0 || bidSteps.some(({ from, step }) => from < 0 || step < 0)) {
    errors.bidSteps = "Fill in every bid step with whole amounts in rupees";
  }

  if (!isSport(sport) || Object.keys(errors).length > 0) return invalid(errors);
  const tournamentId = Number(textIn(formData, "tournamentId")) || null;
  return { payload: { name, sport, tournamentId, purse, minPlayers, maxPlayers, basePrice, rtmCards, bidSteps } };
}

export async function createAuctionAction(formData: FormData): Promise<{ ok: true; id: number } | ActionFailure> {
  const form = readAuction(formData);
  if (!("payload" in form)) return form;
  const result = await call((token) => createAuction(form.payload, token));
  return result.ok ? { ok: true, id: result.data.id } : result;
}

export async function updateAuctionAction(id: number, formData: FormData): Promise<AuctionActionResult> {
  const form = readAuction(formData);
  if (!("payload" in form)) return form;
  return change((token) => updateAuction(id, form.payload, token));
}

export async function deleteAuctionAction(id: number): Promise<AuctionActionResult> {
  const result = await call((token) => deleteAuction(id, token));
  return result.ok ? { ok: true } : result;
}

export async function saveTeamAction(id: number, teamId: number | null, formData: FormData): Promise<AuctionActionResult> {
  const errors: Errors = {};
  const name = textIn(formData, "name");
  const shortCode = textIn(formData, "shortCode").toUpperCase();
  if (!name) errors.name = "Enter a team name";
  else if (name.length > 60) errors.name = "Use 60 characters or fewer";
  if (!/^[A-Z0-9]{2,5}$/.test(shortCode)) errors.shortCode = "Use 2 to 5 letters or numbers";
  const logo = readImage(formData, "logo", errors);
  if (Object.keys(errors).length > 0) return invalid(errors);
  return change((token) => saveAuctionTeam(id, teamId, { name, shortCode }, logo, token));
}

export async function deleteTeamAction(id: number, teamId: number): Promise<AuctionActionResult> {
  return change((token) => deleteAuctionTeam(id, teamId, token));
}

export async function savePlayerAction(
  id: number,
  playerId: number | null,
  formData: FormData,
): Promise<AuctionActionResult> {
  const errors: Errors = {};
  const name = textIn(formData, "name");
  const role = textIn(formData, "role");
  const price = textIn(formData, "basePrice");
  const basePrice = price ? parseRupees(price) : null;
  if (!name) errors.name = "Enter the player's name";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer";
  if (role.length > 50) errors.role = "Use 50 characters or fewer";
  if (price && basePrice === null) errors.basePrice = "Enter a whole amount in rupees";
  const photo = readImage(formData, "photo", errors);
  if (Object.keys(errors).length > 0) return invalid(errors);
  const details = {
    name,
    role: role || null,
    categoryId: Number(textIn(formData, "categoryId")) || null,
    basePrice,
    previousTeamId: Number(textIn(formData, "previousTeamId")) || null,
    // The form names these inputs "detail:<field key>".
    details: Object.fromEntries(
      [...formData.keys()]
        .filter((key) => key.startsWith("detail:"))
        .map((key) => [key.slice("detail:".length), textIn(formData, key)]),
    ),
  };
  return change((token) => saveAuctionPlayer(id, playerId, details, photo, token));
}

export async function deletePlayerAction(id: number, playerId: number): Promise<AuctionActionResult> {
  return change((token) => deleteAuctionPlayer(id, playerId, token));
}

export async function importPlayersAction(
  id: number,
  formData: FormData,
): Promise<{ ok: true; added: number } | ActionFailure> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, code: "VALIDATION_ERROR", message: "Choose an .xlsx or .csv file with players in it" };
  }
  const result = await call((token) => importAuctionPlayers(id, file, token));
  if (!result.ok) return result;
  refresh();
  return { ok: true, added: result.data.added };
}

export async function createCategoryAction(id: number, formData: FormData): Promise<AuctionActionResult> {
  const errors: Errors = {};
  const name = textIn(formData, "name");
  const basePrice = parseRupees(textIn(formData, "basePrice"));
  if (!name) errors.name = "Enter a category name";
  else if (name.length > 50) errors.name = "Use 50 characters or fewer";
  if (basePrice === null) errors.basePrice = "Enter a whole amount in rupees";
  if (basePrice === null || errors.name) return invalid(errors);
  return change((token) => createAuctionCategory(id, { name, basePrice }, token));
}

export async function deleteCategoryAction(id: number, categoryId: number): Promise<AuctionActionResult> {
  return change((token) => deleteAuctionCategory(id, categoryId, token));
}

export async function savePlayerFieldsAction(id: number, fields: PlayerFieldType[]): Promise<AuctionActionResult> {
  if (fields.some(({ label }) => !label.trim())) {
    return { ok: false, code: "VALIDATION_ERROR", message: "Give every field a name" };
  }
  return change((token) => savePlayerFields(id, fields, token));
}

export async function saveLayoutAction(id: number, layout: ScreenLayoutType): Promise<AuctionActionResult> {
  return change((token) => saveLayout(id, layout, token));
}

export async function resetOverlayLinkAction(id: number): Promise<AuctionActionResult> {
  return change((token) => resetOverlayLink(id, token));
}

/** For the control screen, which shows the returned auction without reloading the page. */
export async function commandAction(
  id: number,
  command: AuctionCommandType,
): Promise<{ ok: true; auction: AuctionType } | ActionFailure> {
  const result = await call((token) => sendCommand(id, command, token));
  return result.ok ? { ok: true, auction: result.data } : result;
}

export async function returnPlayersAction(id: number, playerId: number | null): Promise<AuctionActionResult> {
  return change((token) =>
    sendCommand(id, playerId === null ? { action: "RETURN_ALL_UNSOLD" } : { action: "RETURN_PLAYER", playerId }, token),
  );
}
