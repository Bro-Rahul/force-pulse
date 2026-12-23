"use server";

import { getServerSession } from "next-auth";
import { refresh } from "next/cache";
import { options } from "@/app/api/auth/[...nextauth]/options";
import {
  AGE_LABELS,
  BANNER_TYPES,
  FORMAT_LABELS,
  GENDER_LABELS,
  MAX_BANNER_BYTES,
  MULTIPLE_GAMES,
  PERMISSIONS,
  SPORT_LABELS,
  TOURNAMENT_FACILITIES,
} from "@/constants/tournaments";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { todayInIndia } from "@/lib/tournaments";
import { ApiError } from "@/repository/apiErrors";
import {
  addTournamentManager,
  createCategory,
  createTournament,
  deleteCategory,
  deleteTournament,
  editTournamentPermission,
  removeTournamentManager,
  setPublicControl,
  setTournamentStatus,
  updateCategory,
  updateTournamentBanner,
  updateTournamentDetails,
  updateTournamentLogo,
} from "@/repository/tournaments/tournaments.repo";
import type { CreateCategoryRequestType, TournamentPermissionType } from "@/types/tournaments/TournamentApiTypes";
import { indianMobileRegex } from "@/validators/onBoardingValidators";

type ActionFailure = { ok: false; code: string; message: string; errors?: Record<string, string> };
export type TournamentActionResult = { ok: true } | ActionFailure;

const SESSION_EXPIRED: ActionFailure = {
  ok: false,
  code: "SESSION_EXPIRED",
  message: "Your session has expired. Sign in again to continue.",
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The signed-in user's backend JWT, or undefined when it is missing or expired. */
async function backendToken(): Promise<string | undefined> {
  const session = await getServerSession(options);
  const token = session?.user?.token;
  return token && !isBackendTokenExpired(token) ? token : undefined;
}

function toFailure(err: unknown): ActionFailure {
  if (!(err instanceof ApiError)) {
    return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
  }
  if (err.status === 401) return SESSION_EXPIRED;
  if (err.code === "NETWORK_ERROR") {
    return { ok: false, code: err.code, message: "Can't reach the server. Try again in a moment." };
  }
  return { ok: false, code: err.code, message: err.message, errors: err.fieldErrors };
}

/** Reads and checks the fields shared by the create and edit forms. The backend doesn't validate them. */
function readDetails(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const details = {
    name: text("name"),
    description: text("description"),
    startDate: text("startDate"),
    endDate: text("endDate"),
    city: text("city"),
    venue: text("venue"),
    gameRules: text("gameRules"),
    termsAndConditions: text("termsAndConditions"),
    organiserName: text("organiserName"),
    organiserPhone: text("organiserPhone").replace(/[\s-]/g, ""),
  };
  const errors: Record<string, string> = {};
  if (!details.name) errors.name = "Enter a tournament name";
  else if (details.name.length > 100) errors.name = "Use 100 characters or fewer";
  if (!details.city) errors.city = "Enter the city";
  if (!details.venue) errors.venue = "Enter the ground";
  if (!ISO_DATE.test(details.startDate)) errors.startDate = "Choose a start date";
  if (!ISO_DATE.test(details.endDate)) errors.endDate = "Choose an end date";
  else if (details.endDate < details.startDate) errors.endDate = "End date can't be before the start date";
  if (!details.organiserName) errors.organiserName = "Enter the organiser's name";
  else if (details.organiserName.length > 100) errors.organiserName = "Use 100 characters or fewer";
  if (!indianMobileRegex.test(details.organiserPhone)) errors.organiserPhone = "Enter a valid Indian mobile number";
  details.organiserPhone = details.organiserPhone.slice(-10);
  return { details, errors };
}

/** The chosen banner, or null when none was chosen, with a message if it can't be used. */
function readBanner(formData: FormData): { file: File | null; error?: string } {
  const banner = formData.get("bannerImage");
  if (!(banner instanceof File) || banner.size === 0) return { file: null };
  if (!BANNER_TYPES.includes(banner.type)) return { file: banner, error: "Choose a PNG, JPG or WebP image" };
  if (banner.size > MAX_BANNER_BYTES) return { file: banner, error: "Choose an image of 1 MB or less" };
  return { file: banner };
}

/** The new logo, or null when none was chosen, with a message if it can't be used. */
function readLogo(formData: FormData): { logo: File | null; logoError?: string } {
  const logo = formData.get("logoImage");
  if (!(logo instanceof File) || logo.size === 0) return { logo: null };
  if (!BANNER_TYPES.includes(logo.type)) return { logo, logoError: "Choose a PNG, JPG or WebP image" };
  if (logo.size > MAX_BANNER_BYTES) return { logo, logoError: "Choose an image of 1 MB or less" };
  return { logo };
}

const invalid = (errors: Record<string, string>): ActionFailure => ({
  ok: false,
  code: "VALIDATION_ERROR",
  message: "Check the highlighted fields",
  errors,
});

/** Like `toFailure`, but explains the conflict when the name is taken. */
function toNamedFailure(err: unknown): ActionFailure {
  // The slug made from the name is unique, so the same name (or one that differs only in punctuation) conflicts.
  if (err instanceof ApiError && err.code === "DATA_INTEGRITY_ERROR") {
    const message = "A tournament with this or a very similar name already exists";
    return { ok: false, code: err.code, message, errors: { name: message } };
  }
  return toFailure(err);
}

/** POST /organize/tournaments/create. */
export async function createTournamentAction(
  formData: FormData,
): Promise<{ ok: true; tournamentId: number } | ActionFailure> {
  const { details, errors } = readDetails(formData);
  // Only used to pick the banner and start the first category: a tournament's games come from its categories.
  const game = String(formData.get("game") ?? "");
  if (game !== MULTIPLE_GAMES && !isKeyOf(SPORT_LABELS, game)) errors.game = "Choose a game";
  if (!errors.startDate && details.startDate < todayInIndia()) errors.startDate = "Choose today or a later date";
  const { file, error } = readBanner(formData);
  const { logo, logoError } = readLogo(formData);
  if (error) errors.bannerImage = error;
  // The form sends the game's banner when none was uploaded, so without a game there is none yet.
  else if (!file && !errors.game) errors.bannerImage = "Add a banner image";
  if (logoError) errors.logoImage = logoError;
  if (!file || Object.keys(errors).length > 0) return invalid(errors);

  const requested = formData.getAll("facilities").map(String);
  const payload = {
    ...details,
    facilities: TOURNAMENT_FACILITIES.filter((name) => requested.includes(name)).map((name) => ({ name })),
  };

  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;

  let tournamentId: number;
  try {
    tournamentId = (await createTournament(payload, file, logo, token)).id;
  } catch (err) {
    return toNamedFailure(err);
  }

  refresh();
  return { ok: true, tournamentId };
}

const isKeyOf = <T extends object>(labels: T, value: string): value is Extract<keyof T, string> =>
  Object.hasOwn(labels, value);

/** Reads and checks the category form, for adding and editing. */
function readCategory(formData: FormData): { ok: true; payload: CreateCategoryRequestType } | ActionFailure {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const errors: Record<string, string> = {};
  const wholeNumber = (key: string, min: number, max: number) => {
    const value = text(key);
    const number = Number(value);
    if (!/^\d+$/.test(value) || number < min || number > max) {
      errors[key] = `Enter a whole number from ${min} to ${max}`;
    }
    return number;
  };

  const selectedSports = text("selectedSports");
  const format = text("format");
  const genderFormat = text("genderFormat");
  const ageFormat = text("ageFormat");
  if (!isKeyOf(FORMAT_LABELS, format)) errors.format = "Choose a format";
  if (!isKeyOf(GENDER_LABELS, genderFormat)) errors.genderFormat = "Choose who can play";
  if (!isKeyOf(AGE_LABELS, ageFormat)) errors.ageFormat = "Choose an age group";
  const divisionName = text("divisionName");
  if (!divisionName) errors.divisionName = "Enter a division name, such as Open or Division A";
  const totalTeams = wholeNumber("totalTeams", 2, 256);
  const playersPerTeam = wholeNumber("playersPerTeam", 1, 50);
  const substitutesAllow = wholeNumber("substitutesAllow", 0, 50);

  let additionalDetails: CreateCategoryRequestType["additionalDetails"] = null;
  if (!isKeyOf(SPORT_LABELS, selectedSports)) {
    errors.selectedSports = "Choose a sport";
  } else if (selectedSports === "CRICKET") {
    const cricketFormate = text("cricketFormate");
    if (!cricketFormate) errors.cricketFormate = "Choose a match type";
    additionalDetails = { sport: { cricketFormate, overs: String(wholeNumber("overs", 1, 100)) } };
  } else if (selectedSports === "FOOTBALL") {
    const teamVariation = text("teamVariation");
    if (!teamVariation) errors.teamVariation = "Choose a team size";
    additionalDetails = { sport: { teamVariation, matchDuration: String(wholeNumber("matchDuration", 1, 180)) } };
  }

  if (
    !isKeyOf(SPORT_LABELS, selectedSports) ||
    !isKeyOf(FORMAT_LABELS, format) ||
    !isKeyOf(GENDER_LABELS, genderFormat) ||
    !isKeyOf(AGE_LABELS, ageFormat) ||
    Object.keys(errors).length > 0
  ) {
    return invalid(errors);
  }
  return {
    ok: true,
    payload: {
      selectedSports,
      format,
      genderFormat,
      ageFormat,
      divisionName,
      totalTeams,
      playersPerTeam,
      substitutesAllow,
      additionalDetails,
    },
  };
}

/** Adds a category, or saves an existing one when `categorySlug` is given. */
export async function saveCategoryAction(
  slug: string,
  categorySlug: string | null,
  formData: FormData,
): Promise<TournamentActionResult> {
  const category = readCategory(formData);
  if (!category.ok) return category;
  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    if (categorySlug === null) await createCategory(slug, category.payload, token);
    else await updateCategory(slug, categorySlug, category.payload, token);
  } catch (err) {
    // The only rule checked when saving: the limit can't be below the number of teams already in.
    if (err instanceof ApiError && err.code === "CATEGORY_RULE_FORMATE_VIOLATED") {
      return { ...toFailure(err), errors: { totalTeams: err.message } };
    }
    return toFailure(err);
  }
  refresh();
  return { ok: true };
}

/** DELETE /organize/tournaments/{slug}/categories/{categorySlug}. */
export async function deleteCategoryAction(slug: string, categorySlug: string): Promise<TournamentActionResult> {
  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    await deleteCategory(slug, categorySlug, token);
  } catch (err) {
    return toFailure(err);
  }
  refresh();
  return { ok: true };
}

/** Saves the edit form: the details first, then the banner and logo if new ones were chosen. */
export async function updateTournamentAction(slug: string, formData: FormData): Promise<TournamentActionResult> {
  // Dates may be in the past here, so a tournament that has started can still be edited.
  const { details, errors } = readDetails(formData);
  const { file, error } = readBanner(formData);
  const { logo, logoError } = readLogo(formData);
  if (error) errors.bannerImage = error;
  if (logoError) errors.logoImage = logoError;
  if (Object.keys(errors).length > 0) return invalid(errors);

  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  // A new name gives the tournament a new slug.
  let currentSlug: string;
  try {
    currentSlug = (await updateTournamentDetails(
      slug,
      { ...details, startDate: `${details.startDate}T00:00:00`, endDate: `${details.endDate}T00:00:00` },
      token,
    )).slug;
  } catch (err) {
    return toNamedFailure(err);
  }
  if (file) {
    try {
      await updateTournamentBanner(currentSlug, file, token);
    } catch (err) {
      const message = "Your details were saved, but the new banner wasn't. Try the banner again.";
      refresh();
      return { ...toFailure(err), message, errors: { bannerImage: "This image wasn't saved" } };
    }
  }
  if (logo) {
    try {
      await updateTournamentLogo(currentSlug, logo, token);
    } catch (err) {
      const message = "Your details were saved, but the new logo wasn't. Try the logo again.";
      refresh();
      return { ...toFailure(err), message, errors: { logoImage: "This image wasn't saved" } };
    }
  }
  refresh();
  return { ok: true };
}

/** Deletes (hides) a tournament. The caller leaves the page, so there is nothing to refresh here. */
export async function deleteTournamentAction(slug: string): Promise<TournamentActionResult> {
  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    await deleteTournament(slug, token);
  } catch (err) {
    return toFailure(err);
  }
  return { ok: true };
}

/** Publishes (LIVE), which also opens registrations, or unpublishes (DRAFT) a tournament. */
export async function setTournamentStatusAction(
  slug: string,
  status: "DRAFT" | "LIVE",
): Promise<TournamentActionResult> {
  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    if (status === "LIVE") await setPublicControl(slug, { status, acceptRegistrations: true }, token);
    else await setTournamentStatus(slug, status, token);
  } catch (err) {
    return toFailure(err);
  }
  refresh();
  return { ok: true };
}

/** Gives the person with this email access to the tournament. */
export async function addManagerAction(slug: string, formData: FormData): Promise<TournamentActionResult> {
  const email = String(formData.get("email") ?? "").trim();
  const permission = String(formData.get("permission") ?? "");
  const errors: Record<string, string> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address";
  if (!isKeyOf(PERMISSIONS, permission)) {
    errors.permission = "Choose what they can do";
    return invalid(errors);
  }
  if (errors.email) return invalid(errors);

  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    await addTournamentManager(slug, { email, permission }, token);
  } catch (err) {
    if (err instanceof ApiError && err.code === "USER_NOT_FOUND") {
      return { ...toFailure(err), errors: { email: err.message } };
    }
    return toFailure(err);
  }
  refresh();
  return { ok: true };
}

/** Adds or removes one permission of someone who already has access. */
export async function setPermissionAction(
  slug: string,
  userId: number,
  permission: TournamentPermissionType,
  allowed: boolean,
): Promise<TournamentActionResult> {
  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    await editTournamentPermission(slug, { userId, permission, action: allowed ? "ADD" : "REMOVE" }, token);
  } catch (err) {
    return toFailure(err);
  }
  refresh();
  return { ok: true };
}

/** Takes away all of someone's access to the tournament. */
export async function removeManagerAction(slug: string, userId: number): Promise<TournamentActionResult> {
  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    await removeTournamentManager(slug, userId, token);
  } catch (err) {
    return toFailure(err);
  }
  refresh();
  return { ok: true };
}

/** Opens or closes registrations of a published tournament. */
export async function setRegistrationsAction(slug: string, open: boolean): Promise<TournamentActionResult> {
  const token = await backendToken();
  if (!token) return SESSION_EXPIRED;
  try {
    await setPublicControl(slug, { status: "LIVE", acceptRegistrations: open }, token);
  } catch (err) {
    return toFailure(err);
  }
  refresh();
  return { ok: true };
}
