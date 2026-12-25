import { initialLocationDetails, initialPersonalDetails } from "@/features/onboarding/constants/onboarding";
import { LocationAndContactValidatorType, PersonalInfoValidatorType, SportsAndRolesValidatorType } from "@/features/onboarding/validators/onboardingValidators";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface OnBoardingContextType {
    personalDetails: PersonalInfoValidatorType;
    locationDetails: LocationAndContactValidatorType,

    sportsAndRolesDetails: SportsAndRolesValidatorType
    setPersonalDetails: (details: Partial<PersonalInfoValidatorType>) => void;
    setLocationsDetails: (details: Partial<LocationAndContactValidatorType>) => void;
    setSportsAndRoles: (details: SportsAndRolesValidatorType) => void;


    resetOnBoarding: () => void;
}

const useOnBoarding = create<OnBoardingContextType>()(
    persist(
        (set) => ({
            personalDetails: initialPersonalDetails,
            locationDetails: initialLocationDetails,
            sportsAndRolesDetails: [],

            // Merges partial updates (e.g., updating just username or the whole object)
            setPersonalDetails: (details) =>
                set((state) => ({
                    ...state,
                    personalDetails: {
                        ...state.personalDetails,
                        ...details,
                    },
                })),

            setLocationsDetails: (details) =>
                set((state) => ({
                    ...state,
                    locationDetails: {
                        ...state.locationDetails,
                        ...details
                    }
                })),

            setSportsAndRoles: (details) =>
                set((state) => ({
                    ...state,
                    sportsAndRolesDetails: details
                })),
            // Clears every step (and the copy in localStorage) once onboarding is submitted.
            resetOnBoarding: () =>
                set({
                    personalDetails: initialPersonalDetails,
                    locationDetails: initialLocationDetails,
                    sportsAndRolesDetails: [],
                }),
        }),
        {
            name: "onBoarding",
            storage: createJSONStorage(() => localStorage),
            // Important: JSON.parse turns Date back into a string when rehydrating
            onRehydrateStorage: () => (state) => {
                if (state?.personalDetails?.dateOfBirth) {
                    state.personalDetails.dateOfBirth = new Date(
                        state.personalDetails.dateOfBirth
                    );
                }
            },
        }
    )
);

export default useOnBoarding;
