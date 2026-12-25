import { toIsoDate } from "@/common/services/date.service";
import { descendantIds, pickedToIds } from "@/common/services/sportsRoles.service";
import type { OnboardingRequestType } from "@/features/onboarding/types/OnboardingRequestType";
import type { PickedSport, SportsRoleNode } from "@/common/types/SportsRolesTypes";
import type {
  LocationAndContactValidatorType,
  PersonalInfoValidatorType,
} from "@/features/onboarding/validators/onboardingValidators";

/** Keeps only saved picks that still exist in the API's tree (older saves in another shape are dropped). */
export function keepKnownPicks(saved: unknown, sports: SportsRoleNode[]): PickedSport[] {
  if (!Array.isArray(saved)) return [];
  return saved.flatMap((entry) => {
    const sport = sports.find((s) => s.id === entry?.sportId);
    if (!sport || !Array.isArray(entry.roles)) return [];
    const known = descendantIds(sport);
    const kept = (entry.roles as unknown[]).filter((id): id is number => known.includes(id as number));
    return kept.length ? [{ sportId: sport.id, roles: kept }] : [];
  });
}

/** Puts the three validated steps together for POST /auth/onboarding. */
export const toOnboardingRequest = (
  personal: PersonalInfoValidatorType,
  location: LocationAndContactValidatorType,
  picked: PickedSport[],
): OnboardingRequestType => ({
  personalDetail: {
    username: personal.username,
    dateOfBirth: toIsoDate(personal.dateOfBirth),
    // Backend enum is upper-case (MALE / FEMALE / OTHER).
    gender: personal.gender.toUpperCase(),
  },
  locationDetail: {
    city: location.city,
    state: location.state,
    pinCode: location.pinCode,
    phoneNumber: location.contact,
    guardianContact: location.minor ? location.guardianContact.trim() : undefined,
  },
  // The sport itself plus every picked role / sub-role.
  playerSportsRolesIds: pickedToIds(picked),
});
