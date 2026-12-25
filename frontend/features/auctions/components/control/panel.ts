import type { AuctionCommandType, AuctionType } from "@/features/auctions/types/AuctionApiTypes";

/** Sends one click to the backend; `onDone` runs when it worked. */
export type Send = (command: AuctionCommandType, onDone?: () => void) => void;
export type PanelProps = { auction: AuctionType; pending: boolean; send: Send };

export const panelClass = "rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-card";
