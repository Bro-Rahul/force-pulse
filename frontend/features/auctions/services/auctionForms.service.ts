import { NONE } from "@/common/constants/forms";
import { groupDigits, parseRupees } from "@/common/services/money.service";
import type {
  AuctionCategoryType,
  AuctionPlayerRequestType,
  AuctionPlayerType,
  AuctionRequestType,
  AuctionTeamRequestType,
  AuctionType,
} from "@/features/auctions/types/AuctionApiTypes";
import type {
  AuctionCategoryValidatorType,
  AuctionPlayerValidatorType,
  AuctionTeamValidatorType,
  AuctionValidatorType,
} from "@/features/auctions/validators/auctionValidators";

/** Turns the auction forms' values into requests, and saved data into form values. */

/** For values the validator has already checked. */
const amount = (text: string) => parseRupees(text) ?? 0;
const idOrNull = (value: string) => Number(value) || null;

const NEW_AUCTION = {
  purse: 1_000_000,
  minPlayers: 11,
  maxPlayers: 15,
  basePrice: 10_000,
  rtmCards: 0,
  bidSteps: [
    { from: 0, step: 5_000 },
    { from: 100_000, step: 10_000 },
  ],
};

export function auctionFormValues(auction?: AuctionRequestType): Partial<AuctionValidatorType> {
  const { purse, minPlayers, maxPlayers, basePrice, rtmCards, bidSteps } = auction ?? NEW_AUCTION;
  return {
    name: auction?.name ?? "",
    sport: auction?.sport,
    tournamentId: String(auction?.tournamentId ?? NONE),
    purse: groupDigits(purse),
    basePrice: groupDigits(basePrice),
    minPlayers: String(minPlayers),
    maxPlayers: String(maxPlayers),
    rtmCards: String(rtmCards),
    bidSteps: bidSteps.map(({ from, step }) => ({ from: groupDigits(from), step: groupDigits(step) })),
  };
}

export const toAuctionRequest = (values: AuctionValidatorType): AuctionRequestType => ({
  name: values.name,
  sport: values.sport,
  tournamentId: idOrNull(values.tournamentId),
  purse: amount(values.purse),
  basePrice: amount(values.basePrice),
  minPlayers: Number(values.minPlayers),
  maxPlayers: Number(values.maxPlayers),
  rtmCards: Number(values.rtmCards),
  bidSteps: values.bidSteps.map(({ from, step }, index) => ({
    from: index === 0 ? 0 : amount(from),
    step: amount(step),
  })),
});

export const toAuctionTeamRequest = ({ name, shortCode }: AuctionTeamValidatorType): AuctionTeamRequestType => ({
  name,
  shortCode: shortCode.toUpperCase(),
});

export const playerFormValues = (auction: AuctionType, player?: AuctionPlayerType): AuctionPlayerValidatorType => ({
  name: player?.name ?? "",
  categoryId: String(player?.categoryId ?? NONE),
  role: player?.role ?? "",
  basePrice: player ? groupDigits(player.basePrice) : "",
  previousTeamId: String(player?.previousTeamId ?? NONE),
  details: Object.fromEntries(auction.playerFields.flatMap(({ key }) => (key ? [[key, player?.details[key] ?? ""]] : []))),
  photo: null,
});

export const toAuctionPlayerRequest = (values: AuctionPlayerValidatorType): AuctionPlayerRequestType => ({
  name: values.name,
  categoryId: idOrNull(values.categoryId),
  role: values.role || null,
  basePrice: parseRupees(values.basePrice),
  previousTeamId: idOrNull(values.previousTeamId),
  details: values.details,
});

export const toCategoryRequest = ({
  name,
  basePrice,
}: AuctionCategoryValidatorType): Omit<AuctionCategoryType, "id"> => ({ name, basePrice: amount(basePrice) });
