import type {
  AuctionCategoryType,
  AuctionCommandType,
  AuctionRequestType,
  AuctionSummaryType,
  AuctionType,
  PlayerFieldType,
  ScreenLayoutType,
} from "@/types/auctions/AuctionApiTypes";
import { api } from "../api";

/** The backend lets only an auction's owner call these. */

/** `details` has to be a JSON part, because the backend reads it with @RequestPart. */
const multipart = (details: unknown, imageKey: string, image: File | null) => {
  const body = new FormData();
  body.append("details", new Blob([JSON.stringify(details)], { type: "application/json" }));
  if (image) body.append(imageKey, image, image.name);
  return body;
};

export const listAuctions = (token: string) => api.get<AuctionSummaryType[]>("/auctions", { token });

export const getAuction = (id: number, token: string) => api.get<AuctionType>(`/auctions/${id}`, { token });

export const createAuction = (payload: AuctionRequestType, token: string) =>
  api.post<{ id: number }>("/auctions", payload, { token });

export const updateAuction = (id: number, payload: AuctionRequestType, token: string) =>
  api.put<void>(`/auctions/${id}`, payload, { token });

/** Permanent: takes its teams, players and results with it. */
export const deleteAuction = (id: number, token: string) => api.delete(`/auctions/${id}`, { token });

/** One click on the control screen; returns the auction after it. */
export const sendCommand = (id: number, command: AuctionCommandType, token: string) =>
  api.post<AuctionType>(`/auctions/${id}/commands`, command, { token });

/** Fields left out are removed, with their values. */
export const savePlayerFields = (id: number, fields: PlayerFieldType[], token: string) =>
  api.put<void>(`/auctions/${id}/player-fields`, { fields }, { token });

export const saveLayout = (id: number, layout: ScreenLayoutType, token: string) =>
  api.put<void>(`/auctions/${id}/layout`, layout, { token });

export const resetOverlayLink = (id: number, token: string) =>
  api.post<void>(`/auctions/${id}/overlay-link/reset`, undefined, { token });

/** Adds a team, or changes one when `teamId` is given. Without a logo, the old one stays. */
export const saveAuctionTeam = (
  id: number,
  teamId: number | null,
  details: { name: string; shortCode: string },
  logo: File | null,
  token: string,
) => {
  const body = multipart(details, "logo", logo);
  return teamId === null
    ? api.post<void>(`/auctions/${id}/teams`, body, { token })
    : api.put<void>(`/auctions/${id}/teams/${teamId}`, body, { token });
};

export const deleteAuctionTeam = (id: number, teamId: number, token: string) =>
  api.delete(`/auctions/${id}/teams/${teamId}`, { token });

export type AuctionPlayerDetails = {
  name: string;
  categoryId: number | null;
  role: string | null;
  /** Null uses the category's price, or else the auction's lowest. */
  basePrice: number | null;
  previousTeamId: number | null;
  /** Values by player field key. */
  details: Record<string, string>;
};

export const saveAuctionPlayer = (
  id: number,
  playerId: number | null,
  details: AuctionPlayerDetails,
  photo: File | null,
  token: string,
) => {
  const body = multipart(details, "photo", photo);
  return playerId === null
    ? api.post<void>(`/auctions/${id}/players`, body, { token })
    : api.put<void>(`/auctions/${id}/players/${playerId}`, body, { token });
};

export const deleteAuctionPlayer = (id: number, playerId: number, token: string) =>
  api.delete(`/auctions/${id}/players/${playerId}`, { token });

/** Adds every player in an .xlsx or .csv file, or none when a row has a mistake. */
export const importAuctionPlayers = (id: number, file: File, token: string) => {
  const body = new FormData();
  body.append("file", file, file.name);
  return api.post<{ added: number }>(`/auctions/${id}/players/import`, body, { token });
};

export const createAuctionCategory = (id: number, category: Omit<AuctionCategoryType, "id">, token: string) =>
  api.post<void>(`/auctions/${id}/categories`, category, { token });

export const deleteAuctionCategory = (id: number, categoryId: number, token: string) =>
  api.delete(`/auctions/${id}/categories/${categoryId}`, { token });
