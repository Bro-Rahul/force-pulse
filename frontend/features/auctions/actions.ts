"use server";

import { refresh } from "next/cache";
import { callBackend, changeBackend, invalid, invalidForm } from "@/common/lib/serverAction";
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
} from "@/features/auctions/repository/auctions.repo";
import {
  toAuctionPlayerRequest,
  toAuctionRequest,
  toAuctionTeamRequest,
  toCategoryRequest,
} from "@/features/auctions/services/auctionForms.service";
import type { AuctionCommandType, AuctionType, ScreenLayoutType } from "@/features/auctions/types/AuctionApiTypes";
import type { ActionResult } from "@/common/types/ActionTypes";
import {
  auctionCategoryValidator,
  auctionPlayerValidator,
  auctionTeamValidator,
  auctionValidator,
  playerFieldsValidator,
  type AuctionCategoryValidatorType,
  type AuctionPlayerValidatorType,
  type AuctionTeamValidatorType,
  type AuctionValidatorType,
  type PlayerFieldsValidatorType,
} from "@/features/auctions/validators/auctionValidators";

/** The backend checks that the signed-in user owns the auction. */

export async function createAuctionAction(values: AuctionValidatorType): Promise<ActionResult<{ id: number }>> {
  const form = auctionValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const result = await callBackend((token) => createAuction(toAuctionRequest(form.data), token));
  return result.ok ? { ok: true, id: result.data.id } : result;
}

export async function updateAuctionAction(id: number, values: AuctionValidatorType): Promise<ActionResult> {
  const form = auctionValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => updateAuction(id, toAuctionRequest(form.data), token));
}

/** The caller leaves the page, so there is nothing to refresh. */
export async function deleteAuctionAction(id: number): Promise<ActionResult> {
  const result = await callBackend((token) => deleteAuction(id, token));
  return result.ok ? { ok: true } : result;
}

/** Adds a team, or changes one when `teamId` is given. */
export async function saveTeamAction(
  id: number,
  teamId: number | null,
  values: AuctionTeamValidatorType,
): Promise<ActionResult> {
  const form = auctionTeamValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => saveAuctionTeam(id, teamId, toAuctionTeamRequest(form.data), form.data.logo, token));
}

export const deleteTeamAction = async (id: number, teamId: number) =>
  changeBackend((token) => deleteAuctionTeam(id, teamId, token));

/** Adds a player, or changes one when `playerId` is given. */
export async function savePlayerAction(
  id: number,
  playerId: number | null,
  values: AuctionPlayerValidatorType,
): Promise<ActionResult> {
  const form = auctionPlayerValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) =>
    saveAuctionPlayer(id, playerId, toAuctionPlayerRequest(form.data), form.data.photo, token),
  );
}

export const deletePlayerAction = async (id: number, playerId: number) =>
  changeBackend((token) => deleteAuctionPlayer(id, playerId, token));

export async function importPlayersAction(id: number, file: File): Promise<ActionResult<{ added: number }>> {
  if (!(file instanceof File) || file.size === 0) {
    return invalid({}, "Choose an .xlsx or .csv file with players in it");
  }
  const result = await callBackend((token) => importAuctionPlayers(id, file, token));
  if (!result.ok) return result;
  refresh();
  return { ok: true, added: result.data.added };
}

export async function createCategoryAction(id: number, values: AuctionCategoryValidatorType): Promise<ActionResult> {
  const form = auctionCategoryValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => createAuctionCategory(id, toCategoryRequest(form.data), token));
}

export const deleteCategoryAction = async (id: number, categoryId: number) =>
  changeBackend((token) => deleteAuctionCategory(id, categoryId, token));

export async function savePlayerFieldsAction(id: number, values: PlayerFieldsValidatorType): Promise<ActionResult> {
  const form = playerFieldsValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => savePlayerFields(id, form.data.fields, token));
}

export const saveLayoutAction = async (id: number, layout: ScreenLayoutType) =>
  changeBackend((token) => saveLayout(id, layout, token));

export const resetOverlayLinkAction = async (id: number) => changeBackend((token) => resetOverlayLink(id, token));

/** For the control screen, which shows the returned auction without reloading the page. */
export async function commandAction(
  id: number,
  command: AuctionCommandType,
): Promise<ActionResult<{ auction: AuctionType }>> {
  const result = await callBackend((token) => sendCommand(id, command, token));
  return result.ok ? { ok: true, auction: result.data } : result;
}

/** Puts one player, or every unsold player when `playerId` is null, back in the queue. */
export const returnPlayersAction = async (id: number, playerId: number | null) =>
  changeBackend((token) =>
    sendCommand(id, playerId === null ? { action: "RETURN_ALL_UNSOLD" } : { action: "RETURN_PLAYER", playerId }, token),
  );
